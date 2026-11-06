-- project-arcade: undo 23-item-locations.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars).
-- NOT executed. ONLY after batch G's code is reverted: the G code reads items.approx_* and calls these functions.
-- WARNING, data: this drops every stored exact address and point (item_locations), every lender's secret offset, every borrower
-- snapshot, the geocoding counters and the three public items.approx_* columns. items.city keeps the area labels the app wrote.
-- It does NOT bring the city list back. places was empty when 23 retired it, so nothing is lost; to restore the feature, re-apply
-- 10-places.sql, then 15-place-city-guard.sql (15's rollback has to run before 10's, as before).
-- ORDER: if 21-realtime is applied, nothing here depends on it; the five tables of 23 were never in the realtime publication.
begin;

do $pre$
begin
  if to_regclass('public.loan_cards') is not null then
    raise exception 'roll back 27-loan-cards first (27-loan-cards-rollback.sql): 27 replaced loans_meeting_place and share_meeting_place, which this file drops';
  end if;
end $pre$;

drop trigger if exists loans_meeting_place on public.loans;
drop trigger if exists items_approx_point on public.items;
drop trigger if exists item_locations_sync on public.item_locations;
drop trigger if exists item_locations_guard on public.item_locations;
drop function if exists public.loans_meeting_place();
drop function if exists public.items_approx_point();
drop function if exists public.item_locations_sync();
drop function if exists public.item_locations_guard();

-- the signatures of 25-reuse-excludes-own-row.sql, in case it is applied (drop 25 first by its own rollback if you can)
drop function if exists public.item_location_cell(text, numeric, numeric, uuid);
drop function if exists public._resolve_location(uuid, text, numeric, numeric, uuid);
drop function if exists public.map_points(text, text, boolean, boolean, integer, numeric, numeric, numeric, numeric);
drop function if exists public.geocode_take(text);
drop function if exists public.share_meeting_place(uuid);
drop function if exists public.loan_meeting_place(uuid);
drop function if exists public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric);
drop function if exists public.item_location_cell(text, numeric, numeric);
drop function if exists public._resolve_location(uuid, text, numeric, numeric);
drop function if exists public._location_cell(uuid, numeric, numeric, boolean);

drop table if exists public.geocode_usage;
drop table if exists public.geocode_budget;
drop table if exists public.loan_meeting_places;
drop table if exists public.item_locations;
drop table if exists public.location_offsets;

alter table public.items
  drop constraint if exists items_approx_set,
  drop constraint if exists items_approx_range,
  drop constraint if exists items_approx_step,
  drop column if exists approx_lat,
  drop column if exists approx_lng,
  drop column if exists approx_step;
comment on column public.items.city is null;

do $check$
declare t text;
begin
  foreach t in array array['item_locations', 'location_offsets', 'loan_meeting_places', 'geocode_usage', 'geocode_budget'] loop
    if to_regclass('public.' || t) is not null then raise exception 'public.% is still there', t; end if;
  end loop;
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'items' and column_name in ('approx_lat', 'approx_lng', 'approx_step')) then
    raise exception 'an items.approx_* column is still there';
  end if;
  if exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace
              and proname in ('map_points', 'geocode_take', 'share_meeting_place', 'loan_meeting_place', 'set_item_location',
                              'item_location_cell', '_resolve_location', '_location_cell', 'items_approx_point',
                              'item_locations_sync', 'item_locations_guard', 'loans_meeting_place')) then
    raise exception 'a function of 23 is still there';
  end if;
  if exists (select 1 from pg_trigger where tgname in ('loans_meeting_place', 'items_approx_point') and not tgisinternal) then
    raise exception 'a trigger of 23 is still there';
  end if;
end $check$;
commit;
