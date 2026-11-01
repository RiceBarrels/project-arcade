-- project-arcade: undo 10-places.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed.
--
-- Removes the places table (and with it every imported city) and items.place_id. Listings, their city text, loans,
-- queues and everything else are untouched. The only thing lost is the place link on listings, which the map feature
-- needs; owners would pick their city again after a later re-apply.
-- Safe to run twice (IF EXISTS). One transaction.
begin;
drop function if exists public.search_places(text);
drop function if exists public.place_item_counts(text);
drop index if exists public.items_place_idx;
alter table public.items drop column if exists place_id;     -- also drops its foreign key
drop table if exists public.places;                          -- also drops its policy, indexes and checks
commit;
