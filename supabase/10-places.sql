-- project-arcade: public list of places (city centres) and the optional link from a listing to one.
-- Run after 09-table-grants.sql, by hand in the Supabase SQL editor (project-arcade, NOT huarencars).
-- NOT executed anywhere yet. Plan and privacy reasoning: docs/map-plan.md (option A, sections 2 and 3).
--
-- What it adds
--   public.places      reference data: one row per city centre, loaded from the GeoNames "cities5000" dump by the
--                      import in supabase/import/ (separate step, see its README). Empty after this file.
--   items.place_id     nullable link to a place, ON DELETE SET NULL. items.city stays as it is (the display label,
--                      still searched with ilike, still NOT NULL), so every existing query, card and the browse
--                      filter keep working unchanged. Rows without a place_id are simply not on the map.
--
-- Privacy rule enforced by the database: coordinates are at most 2 decimals (about 1.1 km), checked on every write.
-- The column is plain numeric on purpose: numeric(5,2) would silently round a precise value on insert, so the check
-- below could never fire. With plain numeric a value with more than 2 decimals is REJECTED. (The import rounds
-- first, half up, and the rows it produces already satisfy the check.)
--
-- Least privilege (same rules as 09): Supabase's default privileges would hand anon and authenticated every
-- privilege on a new public table, so they are revoked explicitly and only SELECT is granted back. No INSERT,
-- UPDATE or DELETE policy exists, and RLS has no write path for client roles. Only the table owner (the postgres
-- role used by the SQL editor and the Table Editor) can load or change rows; the owner is not subject to RLS.
-- service_role is left alone, like in 09.
--
-- Data licence: GeoNames, CC BY 4.0, https://www.geonames.org/ - the site needs a visible credit line
-- ("City data from GeoNames, licensed CC BY 4.0."); the table comment repeats it.
--
-- Idempotent (IF NOT EXISTS / DROP POLICY IF EXISTS) and all-or-nothing: one transaction, and the final DO block
-- raises on any surprise, which rolls everything back. Undo: 10-places-rollback.sql.
begin;

create table if not exists public.places (
  id           integer primary key,                                    -- GeoNames geonameid, kept so a re-import is an upsert
  name         text not null check (char_length(name) between 1 and 200),
  ascii_name   text not null check (char_length(ascii_name) between 1 and 200),   -- what the picker searches
  admin1_code  text check (char_length(admin1_code) <= 20),            -- GeoNames first-level division code (state/province)
  admin1_name  text check (char_length(admin1_name) <= 200),           -- its name, for "Portland, Oregon, US"
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),     -- ISO 3166-1 alpha-2
  lat          numeric not null,
  lng          numeric not null,
  population   integer not null default 0 check (population >= 0),
  timezone     text check (char_length(timezone) <= 64),               -- IANA name, optional
  constraint places_lat_range check (lat between -90 and 90),
  constraint places_lng_range check (lng between -180 and 180),
  constraint places_lat_2dp   check (scale(lat) <= 2),
  constraint places_lng_2dp   check (scale(lng) <= 2)
);
comment on table public.places is
  'City centres, public read-only reference data. Source: GeoNames cities5000, CC BY 4.0 (https://www.geonames.org/). Coordinates are rounded to 2 decimals (about 1.1 km); a check refuses anything finer.';

-- Prefix search for the city picker (used by search_places below): lower(ascii_name) like 'port%' or lower(name) like 'port%'.
create index if not exists places_ascii_prefix_idx on public.places (lower(ascii_name) text_pattern_ops);
create index if not exists places_name_prefix_idx  on public.places (lower(name) text_pattern_ops);

alter table public.items
  add column if not exists place_id integer references public.places (id) on delete set null;
-- Partial: most rows may have no place yet. Also serves the FK check when a place row is ever deleted, and
-- the per-city count for the map (group by place_id).
create index if not exists items_place_idx on public.items (place_id) where place_id is not null;

-- Picker search. The browser could ilike the table directly, but that cannot use the prefix indexes and the user's
-- text would act as a LIKE pattern; this function escapes it, matches the start of the ASCII name or of the local
-- name (so "zur" and "zür" both find Zürich), needs at least 2 characters, returns the 8 largest matches.
-- SECURITY INVOKER (the caller's rights apply; places is world-readable anyway), no private data.
create or replace function public.search_places(p_query text)
returns table (id integer, name text, admin1_name text, country_code text, population integer)
language sql stable security invoker set search_path = ''
as $$
  with q as (
    select replace(replace(replace(lower(btrim(coalesce(p_query, ''))), '\', '\\'), '%', '\%'), '_', '\_') as pat,
           char_length(btrim(coalesce(p_query, ''))) as len
  )
  select p.id, p.name, p.admin1_name, p.country_code, p.population
  from public.places p, q
  where q.len between 2 and 80
    and (lower(p.ascii_name) like q.pat || '%' or lower(p.name) like q.pat || '%')
  order by p.population desc, p.id
  limit 8
$$;

-- One row per city that has at least one available listing, optionally for one category: what the Browse map draws.
-- Counting in SQL keeps the app clear of the 1000-row response cap. SECURITY INVOKER: the caller's own rights and RLS
-- apply to items and places, so this exposes nothing a visitor cannot already read: a city name, the city centre
-- (2 decimals) and a count. p_category null = all categories (same slug as items.category).
create or replace function public.place_item_counts(p_category text default null)
returns table (place_id integer, name text, admin1_name text, country_code text, lat numeric, lng numeric, item_count integer)
language sql stable security invoker set search_path = ''
as $$
  select p.id, p.name, p.admin1_name, p.country_code, p.lat, p.lng, count(*)::integer
  from public.items i
  join public.places p on p.id = i.place_id
  where i.status = 'available' and (p_category is null or i.category = p_category)
  group by p.id
  order by count(*) desc, p.id
$$;

alter table public.places enable row level security;
drop policy if exists places_select on public.places;
create policy places_select on public.places for select to anon, authenticated using (true);

revoke all on public.places from anon, authenticated;
grant  select on public.places to anon, authenticated;
-- Functions are executable by PUBLIC by default; make the two grants explicit instead.
revoke execute on function public.search_places(text), public.place_item_counts(text) from public;
grant  execute on function public.search_places(text), public.place_item_counts(text) to anon, authenticated;

-- Self-check. Any failure raises, the transaction aborts, and nothing from this file is applied.
do $check$
declare t text;
begin
  if not (select relrowsecurity from pg_class where oid = 'public.places'::regclass) then
    raise exception 'RLS is not enabled on public.places';
  end if;
  if (select count(*) from pg_policies where schemaname = 'public' and tablename = 'places') <> 1
     or exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'places' and cmd <> 'SELECT') then
    raise exception 'public.places must have exactly one policy, for SELECT';
  end if;
  foreach t in array array['anon', 'authenticated'] loop
    if not has_table_privilege(t, 'public.places', 'select')
       or has_table_privilege(t, 'public.places', 'insert,update,delete,truncate,references,trigger,maintain') then
      raise exception '% privileges on public.places are not SELECT-only', t;
    end if;
    if not has_function_privilege(t, 'public.search_places(text)', 'execute')
       or not has_function_privilege(t, 'public.place_item_counts(text)', 'execute') then
      raise exception '% cannot execute the places functions', t;
    end if;
  end loop;
  if exists (select 1 from pg_proc p
             where p.oid in ('public.search_places(text)'::regprocedure, 'public.place_item_counts(text)'::regprocedure)
               and (p.prosecdef
                    or exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0))) then
    raise exception 'the places functions must be SECURITY INVOKER and not executable by PUBLIC';
  end if;
  if not exists (select 1 from pg_constraint
                 where conrelid = 'public.items'::regclass and confrelid = 'public.places'::regclass
                   and contype = 'f' and confdeltype = 'n') then            -- 'n' = ON DELETE SET NULL
    raise exception 'items.place_id must reference places ON DELETE SET NULL';
  end if;
  if (select count(*) from pg_constraint where conrelid = 'public.places'::regclass
        and conname in ('places_lat_range', 'places_lng_range', 'places_lat_2dp', 'places_lng_2dp')) <> 4 then
    raise exception 'a coordinate check on public.places is missing';
  end if;
  -- the rounding check must really fire (the row is never stored: the insert fails, or the raise below rolls back)
  begin
    insert into public.places (id, name, ascii_name, country_code, lat, lng) values (-1, 'x', 'x', 'ZZ', 1.234, 1.00);
    raise exception 'public.places accepted a latitude with 3 decimals';
  exception when check_violation then null;
  end;
  -- the existing browse paths must still work: city is untouched and place_id is optional
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'items'
                 and column_name = 'city' and is_nullable = 'NO')
     or not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'items'
                 and column_name = 'place_id' and is_nullable = 'YES') then
    raise exception 'items.city / items.place_id nullability is not as expected';
  end if;
end $check$;

commit;
