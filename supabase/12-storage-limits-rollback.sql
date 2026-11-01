-- project-arcade: undo 12-storage-limits.sql (back to the state after 03-storage.sql). By hand in the Supabase SQL
-- editor (project-arcade, NOT huarencars). NOT executed. Files already in the bucket are not touched.
-- Note: this also brings back the missing SELECT policy bug (delete account can fail for users with photos).
begin;
drop policy if exists item_photos_insert on storage.objects;
create policy item_photos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'item-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists item_photos_update on storage.objects;
create policy item_photos_update on storage.objects for update to authenticated
  using (bucket_id = 'item-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists item_photos_select_own on storage.objects;
drop function if exists public.photo_quota_ok();
update storage.buckets set file_size_limit = 5242880 where id = 'item-photos';
commit;
