-- project-arcade: undo 15-place-city-guard.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars).
-- NOT executed. City texts already rewritten stay as they are.
begin;
drop trigger if exists items_place_city on public.items;
drop function if exists public.items_place_city();
commit;
