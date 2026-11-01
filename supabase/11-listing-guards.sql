-- project-arcade: guards for listings (items) and a few profile fields, for the day writes open to every signed-in
-- user. Run after 10-places.sql (it does not depend on it), by hand in the Supabase SQL editor (project-arcade,
-- NOT huarencars). NOT executed anywhere yet. Undo: 11-listing-guards-rollback.sql.
--
-- Gaps closed (from the write-path review):
--   * items.created_at / updated_at / id were client-writable: a future created_at pinned a listing to the top of
--     Browse. Now created_at and updated_at are set by the server and id never changes.
--   * items.photos paths were unchecked text (any string, any length, other people's folders, ".." segments).
--     Now every path must be <owner uid>/<safe name>[/<safe name>[/<safe name>]], at most 200 characters; a name part
--     uses only letters, digits, "_" and "-", with dots allowed inside (never at the start, never two in a row).
--   * items.status could be set freely by the owner (for example "available" while the item is out). Now the owner can
--     only move a listing between available and hidden. "on_loan" is set only while an approved / handed_off loan
--     exists, which is exactly what the loan triggers do; a listing cannot leave "on_loan", or become "available",
--     while such a loan exists. After a damage report the item is hidden; the owner CAN relist it (hidden -> available)
--     because the damaged loan is closed.
--   * no caps: at most 10 new listings per hour, 25 active (available or on loan) at a time, 60 rows in total per owner.
--   * a listing with an open loan (requested, approved or handed_off) can no longer be deleted by its owner (use hide,
--     or decline the request first). Before this, deleting it silently dropped the queue and orphaned the loan.
--   * profiles.created_at was editable ("member since" could be forged); avatar_url was free text.
--   * damage price was only "not negative": a listing could say price 0 without waiving. Now a listing needs a damage
--     price above 0 unless the lender explicitly waives it (then it must be 0, already enforced by 01). A paid
--     (not free) listing needs a fee above 0 (01 only demanded a fee that is not negative).
--   * category was only blocked by a word pattern. Now it must be one of the allowed slugs, kept in a small table
--     public.categories (read-only for users): hand-tools, cameras, camping, games, music, sports, kitchen, party,
--     the same list as `categories` in lib/domain.ts (the app still holds the labels; the database holds the allowed
--     slugs). To add a category later, insert a row in the SQL editor; no schema change is needed. The word-pattern
--     check from 01 stays as a second backstop.
--   * a visible listing needs a photo: status 'available' or 'on_loan' requires at least one entry in photos. A hidden
--     draft may have none (the app creates the listing hidden with no photos, then sets photos and status 'available' in
--     ONE update). The loan triggers only move between on_loan / available / hidden and never touch photos, so they are
--     unaffected: relisting an item that has photos works, relisting one without photos is refused (items_available_needs_photo).
--     Photos deleted from storage are not tied to items.photos; this rule only looks at the array.
--   The rules above are added only after a preflight that counts existing rows breaking them; if any exist the
--   whole file stops with the counts and nothing is applied (production has no real listings yet).
--
-- The caps and the delete guard apply to signed-in users only (auth.uid() is not null). The SQL editor and the service
-- role have no auth.uid(), so manual admin work is not blocked.
--
-- Checks that are NOT repeated here and must stay as they are: 01 (category blocklist, safety_ack, damage price
-- NOT NULL with CHECK, fee consistency), 02 (RLS: owner-only insert/update/delete), items_lock_owner (owner_id).
-- For 1 (code session): item photo paths must follow the pattern above, e.g. <uid>/<item_id>/<random>.webp.
begin;

-- ------------------------------------------------------------------ profiles
alter table public.profiles drop constraint if exists profiles_avatar_url_ok;
alter table public.profiles add constraint profiles_avatar_url_ok check (
  avatar_url is null
  or (char_length(avatar_url) <= 300
      and avatar_url ~ '^https://[a-z0-9]{10,40}\.supabase\.co/storage/v1/object/public/[A-Za-z0-9_./-]+$'
      and avatar_url !~ '\.\.')
);

create or replace function public.profiles_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.created_at := old.created_at;      -- "member since" is not editable
  return new;
end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.profiles_guard();
revoke execute on function public.profiles_guard() from public, anon, authenticated;

-- ------------------------------------------------------------------ items: price rules and category allowlist
create table if not exists public.categories (
  slug text primary key check (char_length(slug) <= 60 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
comment on table public.categories is
  'Allowed listing categories (slugs). Read-only for users; keep in step with lib/domain.ts. High-risk categories are never added.';
insert into public.categories (slug) values
  ('hand-tools'), ('cameras'), ('camping'), ('games'), ('music'), ('sports'), ('kitchen'), ('party')
on conflict (slug) do nothing;
alter table public.categories enable row level security;
drop policy if exists categories_select on public.categories;
create policy categories_select on public.categories for select to anon, authenticated using (true);
revoke all on public.categories from anon, authenticated;
grant  select on public.categories to anon, authenticated;

do $pre$
declare no_price int; no_fee int; bad_cat int; no_photo int;
begin
  select count(*) into no_price from public.items where not (damage_waived or damage_price > 0);
  select count(*) into no_fee   from public.items where not is_free and not (fee_amount > 0);
  select count(*) into bad_cat  from public.items where category not in (select slug from public.categories);
  select count(*) into no_photo from public.items where status in ('available', 'on_loan') and cardinality(photos) < 1;
  if no_price > 0 or no_fee > 0 or bad_cat > 0 or no_photo > 0 then
    raise exception 'existing listings break the new rules: % without a damage price, % with a zero fee, % with a category outside the allowed list, % visible without a photo; fix, hide or delete them first',
      no_price, no_fee, bad_cat, no_photo;
  end if;
end $pre$;

alter table public.items drop constraint if exists items_damage_price_required;
alter table public.items add constraint items_damage_price_required check (damage_waived or damage_price > 0);
alter table public.items drop constraint if exists items_fee_positive;
alter table public.items add constraint items_fee_positive check (is_free or fee_amount > 0);
alter table public.items drop constraint if exists items_available_needs_photo;
alter table public.items add constraint items_available_needs_photo check (status = 'hidden' or cardinality(photos) >= 1);
alter table public.items drop constraint if exists items_category_fk;
alter table public.items add constraint items_category_fk
  foreign key (category) references public.categories (slug) on update restrict on delete restrict;

-- ------------------------------------------------------------------ items: insert / update guard
create or replace function public.items_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  pat text;
  p text;
  open_loan boolean;
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.updated_at := now();
    if new.status = 'on_loan' then
      raise exception 'item_status_not_allowed: a new listing cannot start as on loan';
    end if;
  else
    if new.id <> old.id then raise exception 'items.id is immutable'; end if;
    new.created_at := old.created_at;
    if new.status is distinct from old.status then
      select exists (select 1 from public.loans where item_id = old.id and status in ('approved', 'handed_off')) into open_loan;
      if new.status = 'on_loan' and not open_loan then
        raise exception 'item_status_not_allowed: on_loan is set by loans only';
      end if;
      if (old.status = 'on_loan' or new.status = 'available') and open_loan then
        raise exception 'item_has_open_loan: this item is out on loan; finish the loan first';
      end if;
    end if;
  end if;

  -- photo paths: <owner>/<name>[/<name>[/<name>]]
  if tg_op = 'INSERT' or new.photos is distinct from old.photos then
    pat := '^' || new.owner_id::text || '/[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*(/[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*){0,2}$';
    foreach p in array new.photos loop
      if p is null or char_length(p) > 200 or p !~ pat then
        raise exception 'invalid_photo_path: photo paths must be <your user id>/<item id>/<file name> with plain characters';
      end if;
    end loop;
  end if;

  -- caps (signed-in users only)
  if uid is not null then
    if tg_op = 'INSERT' then
      if (select count(*) from public.items
          where owner_id = new.owner_id and created_at > now() - interval '1 hour') >= 10 then
        raise exception 'item_rate_limited: at most 10 new listings per hour';
      end if;
      if (select count(*) from public.items where owner_id = new.owner_id) >= 60 then
        raise exception 'item_limit_total: too many listings; delete some first';
      end if;
    end if;
    if new.status in ('available', 'on_loan') and (tg_op = 'INSERT' or old.status = 'hidden') then
      if (select count(*) from public.items
          where owner_id = new.owner_id and status in ('available', 'on_loan')) >= 25 then
        raise exception 'item_limit_active: at most 25 active listings; hide or delete one first';
      end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists items_guard on public.items;
create trigger items_guard before insert or update on public.items
  for each row execute function public.items_guard();
revoke execute on function public.items_guard() from public, anon, authenticated;

-- ------------------------------------------------------------------ items: delete guard
create or replace function public.items_before_delete() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and exists (
       select 1 from public.loans
       where item_id = old.id and status in ('requested', 'approved', 'handed_off')) then
    raise exception 'item_has_open_loan: answer or finish the open loan before deleting this listing (or hide it)';
  end if;
  return old;
end $$;
drop trigger if exists items_before_delete on public.items;
create trigger items_before_delete before delete on public.items
  for each row execute function public.items_before_delete();
revoke execute on function public.items_before_delete() from public, anon, authenticated;

-- ------------------------------------------------------------------ self-check
do $check$
begin
  if (select count(*) from pg_trigger
      where tgname in ('items_guard', 'items_before_delete', 'profiles_guard') and not tgisinternal and tgenabled = 'O') <> 3 then
    raise exception 'a guard trigger is missing or disabled';
  end if;
  if exists (select 1 from unnest(array['public.items_guard()', 'public.items_before_delete()', 'public.profiles_guard()']) f
             where has_function_privilege('anon', f, 'execute') or has_function_privilege('authenticated', f, 'execute')) then
    raise exception 'a guard function is executable by users';
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.profiles'::regclass and conname = 'profiles_avatar_url_ok') then
    raise exception 'profiles_avatar_url_ok is missing';
  end if;
  if (select count(*) from pg_constraint where conrelid = 'public.items'::regclass
        and conname in ('items_damage_price_required', 'items_fee_positive', 'items_category_fk', 'items_available_needs_photo')) <> 4 then
    raise exception 'an items price / category constraint is missing';
  end if;
  if (select count(*) from public.categories) < 8 then
    raise exception 'public.categories was not seeded';
  end if;
  if not has_table_privilege('anon', 'public.categories', 'select')
     or has_table_privilege('anon', 'public.categories', 'insert,update,delete,truncate,references,trigger,maintain')
     or has_table_privilege('authenticated', 'public.categories', 'insert,update,delete,truncate,references,trigger,maintain') then
    raise exception 'public.categories privileges are not SELECT-only';
  end if;
  -- the other loan/listing rules this file relies on still exist
  if not exists (select 1 from pg_trigger where tgname = 'items_lock_owner' and tgrelid = 'public.items'::regclass) then
    raise exception 'items_lock_owner is missing';
  end if;
end $check$;

commit;
