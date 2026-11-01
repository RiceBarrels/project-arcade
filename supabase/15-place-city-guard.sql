-- project-arcade: keep items.city in step with items.place_id. Run AFTER 10-places.sql (it needs public.places and
-- items.place_id; it stops with a clear message if they are missing), by hand in the Supabase SQL editor
-- (project-arcade, NOT huarencars). NOT executed anywhere yet. Undo: 15-place-city-guard-rollback.sql.
--
-- Why: a listing carries the city twice, the free text items.city (shown on cards, searched with ilike) and the link
-- items.place_id (used by the map). Nothing stopped them from disagreeing (a pin in one city, a label of another).
--
-- Rule: when place_id is set, the database writes city itself:
--     <places.name>, <places.admin1_name>      for example  Portland, Oregon
--     <places.name>, <places.country_code>     when the place has no region name   for example  Reykjavik, IS
--   cut to 80 characters. Whatever the client sends for city is replaced. When place_id is NULL the city stays free
--   text ("other city" fallback). Changing place_id or city on an existing row re-applies the rule; the foreign key's
--   ON DELETE SET NULL leaves city as it was (history of what was shown).
-- The app should show/preview exactly this label, so nothing visibly changes for the user.
--
-- The existing rows are fixed by the last statement (a no-op update of place_id fires the trigger). The self-check
-- then proves no row disagrees. One transaction: any failure applies nothing.
begin;

do $pre$
begin
  if to_regclass('public.places') is null
     or not exists (select 1 from information_schema.columns
                    where table_schema = 'public' and table_name = 'items' and column_name = 'place_id') then
    raise exception 'apply 10-places.sql first (public.places and items.place_id are missing)';
  end if;
end $pre$;

create or replace function public.items_place_city() returns trigger
language plpgsql set search_path = '' as $$
declare lbl text;
begin
  if new.place_id is not null then
    select left(p.name || ', ' || coalesce(p.admin1_name, p.country_code), 80) into lbl
      from public.places p where p.id = new.place_id;
    if found then new.city := lbl; end if;     -- an unknown place is refused by the foreign key
  end if;
  return new;
end $$;
drop trigger if exists items_place_city on public.items;
create trigger items_place_city before insert or update of place_id, city on public.items
  for each row execute function public.items_place_city();
revoke execute on function public.items_place_city() from public, anon, authenticated;

-- bring existing rows in line
update public.items set place_id = place_id where place_id is not null;

do $check$
begin
  if not exists (select 1 from pg_trigger where tgname = 'items_place_city' and tgrelid = 'public.items'::regclass
                 and not tgisinternal and tgenabled = 'O') then
    raise exception 'items_place_city is missing or disabled';
  end if;
  if exists (select 1 from public.items i join public.places p on p.id = i.place_id
             where i.city <> left(p.name || ', ' || coalesce(p.admin1_name, p.country_code), 80)) then
    raise exception 'a listing city still disagrees with its place';
  end if;
  if has_function_privilege('anon', 'public.items_place_city()', 'execute')
     or has_function_privilege('authenticated', 'public.items_place_city()', 'execute') then
    raise exception 'items_place_city() is executable by users';
  end if;
end $check$;

commit;
