-- project-arcade: undo 11-listing-guards.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed.
-- Removes the listing/profile guards; data is untouched. After this, listings are unguarded again (see the review).
begin;
drop trigger if exists items_before_delete on public.items;
drop trigger if exists items_guard on public.items;
drop trigger if exists profiles_guard on public.profiles;
drop function if exists public.items_before_delete();
drop function if exists public.items_guard();
drop function if exists public.profiles_guard();
alter table public.profiles drop constraint if exists profiles_avatar_url_ok;
alter table public.items drop constraint if exists items_available_needs_photo;
alter table public.items drop constraint if exists items_category_fk;
alter table public.items drop constraint if exists items_fee_positive;
alter table public.items drop constraint if exists items_damage_price_required;
drop table if exists public.categories;
commit;
