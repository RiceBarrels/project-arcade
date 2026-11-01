-- project-arcade: storage fixes and limits for the item-photos bucket. Run after 03-storage.sql (and, by convention,
-- after 11), by hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed anywhere yet.
-- Undo: 12-storage-limits-rollback.sql.
--
-- 1. Bug (H2 in the review): 03 gave signed-in users INSERT / UPDATE / DELETE on their own folder but no SELECT. The
--    Storage API's list() and remove() read the rows first, so with no SELECT policy they most likely see nothing:
--    the app's "remove all my photos" finds an empty folder, and delete_my_account() then refuses because photos
--    remain (delete_photos_first). Fix: a SELECT policy for the user's OWN folder only. The bucket is public, so anyone
--    can already fetch a photo by URL; this adds no exposure, it only lets owners list and manage their own files.
--    (Not verifiable from SQL alone: after applying, test with a real account: upload, replace, delete, delete account.)
-- 2. Cap: at most 150 photo objects per user (a policy check, so it also stops direct API calls). Storage triggers are
--    not used because the SQL editor role may not own storage.objects.
-- 3. Shape: at most 3 folder levels and a full path of at most 200 characters (matches the photo-path rule in 11).
-- 4. The bucket's per-file limit drops from 5 MB to 2 MB; the app compresses images before upload (1 session).
--    Allowed types stay image/jpeg, image/png, image/webp. The type is checked from the Content-Type the client sends,
--    not from the file's bytes; there is no cheap SQL fix for that.
-- Worst case per abuser after this: 150 files x 2 MB = 300 MB (before: unlimited).
begin;

update storage.buckets set file_size_limit = 2097152 where id = 'item-photos';      -- 2 MB

-- Number of objects the caller already owns in the bucket. SECURITY INVOKER: it reads through the caller's own SELECT
-- policy (own folder), so it counts exactly their files.
create or replace function public.photo_quota_ok() returns boolean
language sql stable security invoker set search_path = ''
as $$
  select count(*) < 150
  from storage.objects
  where bucket_id = 'item-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
$$;
revoke execute on function public.photo_quota_ok() from public, anon;
grant  execute on function public.photo_quota_ok() to authenticated;

drop policy if exists item_photos_select_own on storage.objects;
create policy item_photos_select_own on storage.objects for select to authenticated
  using (bucket_id = 'item-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists item_photos_insert on storage.objects;
create policy item_photos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'item-photos'
              and (storage.foldername(name))[1] = (select auth.uid())::text
              and cardinality(storage.foldername(name)) <= 3
              and char_length(name) <= 200
              and public.photo_quota_ok());

drop policy if exists item_photos_update on storage.objects;
create policy item_photos_update on storage.objects for update to authenticated
  using (bucket_id = 'item-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'item-photos'
              and (storage.foldername(name))[1] = (select auth.uid())::text
              and cardinality(storage.foldername(name)) <= 3
              and char_length(name) <= 200);
-- item_photos_delete from 03 stays as it is.

do $check$
begin
  if (select file_size_limit from storage.buckets where id = 'item-photos') <> 2097152 then
    raise exception 'bucket limit was not set to 2 MB';
  end if;
  if (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects'
        and policyname in ('item_photos_select_own', 'item_photos_insert', 'item_photos_update', 'item_photos_delete')) <> 4 then
    raise exception 'an item_photos policy is missing';
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects'
                 and policyname = 'item_photos_insert' and with_check like '%photo_quota_ok%') then
    raise exception 'the insert policy does not call photo_quota_ok()';
  end if;
  if (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects'
        and policyname = 'item_photos_select_own' and cmd = 'SELECT' and roles = '{authenticated}') <> 1 then
    raise exception 'the select policy is not for authenticated only';
  end if;
  if has_function_privilege('anon', 'public.photo_quota_ok()', 'execute')
     or not has_function_privilege('authenticated', 'public.photo_quota_ok()', 'execute')
     or (select prosecdef from pg_proc where oid = 'public.photo_quota_ok()'::regprocedure) then
    raise exception 'photo_quota_ok() privileges / security mode are wrong';
  end if;
end $check$;

commit;
