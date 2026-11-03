-- project-arcade: private meeting addresses, an offset public area for every listing, the map query, the borrower's meeting-place
-- snapshot, the geocoding quota, and the retirement of the city list (places). Run by hand in the Supabase SQL editor
-- (project-arcade, NOT huarencars). NOT executed anywhere yet. Undo: 23-item-locations-rollback.sql.
-- Design: location-design.md (sections 1.1 to 1.3, 7.1, 12 to 14). Needs 01 to 09 and 11 (items_guard); it works with or
-- without 10, 15 and 17 to 21. It ships with 17 to 20, BEFORE batch G (the G code reads the new columns).
--
-- What it adds
--   public.item_locations     the exact address and point of a listing. PRIVATE: a signed-in owner can only SELECT their own row.
--                             Rows are written only by set_item_location(), so the area label and the point change together.
--   public.location_offsets   a secret shift of the public grid for each lender (no API role can read the table; a lender who probes
--                             item_location_cell() can work out their own offset, which is harmless: it is their own grid).
--   items.approx_lat/lng/step the PUBLIC location of a listing: the centre of a grid cell (0.01 degree = about 1 km, or 0.05 degree
--                             = about 5 km for a "wide" listing). Derived by the database from item_locations and the lender's
--                             secret offset; a value sent by a client is always replaced. The public point is at most one cell
--                             step (about 1.1 km north-south, 0.8 km east-west in Canada; five times that for wide) from the spot.
--   items.city                keeps its name and meaning "area label" (the label of the public cell, filled by the app).
--   public.loan_meeting_places the borrower's snapshot of the address, taken when the lender approves. Readable (through
--                             loan_meeting_place) only while the loan is approved or handed_off; deleted when the loan closes.
--   map_points(...)           ONE definer function for the map: the list's rules (q, category, Free, Ready) over the public cells,
--                             plus an optional bounding box. No distance parameter: the server is never a distance oracle.
--   geocode_usage / geocode_budget / geocode_take()  per-user and global daily counters for the geocoder (Geoapify Free; superseded by 24: LocationIQ Free, 5000/day).
--   RETIRED here: places, items.place_id, items_place_city, search_places, place_item_counts (10 and 15; 22 was never applied and
--   is deleted from the repository). The S1 check (2026-11-02) found no place code in the commit production runs (f585693).
--
-- Function contract for the app (the signatures are frozen; see location-design.md section 14):
--   item_location_cell(p_address, p_lat, p_lng) returns (lat, lng, wide_lat, wide_lng)    authenticated; the caller's own fine and
--                             wide public cell for a point (no provider call, no quota; the only thing it may store is the
--                             caller's secret offset on first use).
--   set_item_location(p_item, p_address, p_lat, p_lng, p_wide, p_area, p_cell_lat, p_cell_lng) returns (approx_lat, approx_lng,
--                             approx_step)    authenticated, owner only. p_area is the label the app made for (p_cell_lat, p_cell_lng);
--                             if that is not the cell the database computes it raises area_cell_changed (relabel and retry once).
--   loan_meeting_place(p_loan) returns (address)   authenticated, lender or borrower, status approved or handed_off only.
--   share_meeting_place(p_loan) returns void       authenticated, lender only: copies the item's current address into the snapshot.
--   map_points(p_q, p_category, p_free, p_ready, p_limit, p_west, p_south, p_east, p_north) returns (id, title, lat, lng, step, total)
--                             anon and authenticated. The four bbox arguments are optional (all four or none; bbox_invalid).
--   geocode_take(p_kind) returns boolean           authenticated; false means the daily cap is reached.
--   Errors (the text before the first colon): not_signed_in, area_invalid, address_invalid, location_invalid, location_not_owner,
--   area_cell_changed, meeting_not_lender, meeting_not_open, meeting_place_missing, geocode_kind_invalid, bbox_invalid.
--
-- Privacy limits that stay (disclosed in the privacy text): the operator can read everything in the Supabase dashboard; a borrower
-- who learns one exact address learns that lender's offset to within a cell; a profile links its listings' areas; a lender who
-- calls set_item_location directly can write any 80-character label for their own listing (as today's free-text city).
--
-- No probe inserts into production tables; the self-check at the end reads the catalogue only. One transaction: either everything
-- applies or nothing does. Behaviour: supabase/tests/behavior-test.sql group 23.
begin;

-- ------------------------------------------------------------------ pre-check
do $pre$
declare t text;
begin
  if to_regclass('public.items') is null or to_regclass('public.profiles') is null or to_regclass('public.loans') is null
     or to_regclass('public.queue_entries') is null then
    raise exception '23 needs the profiles, items, loans and queue_entries tables (01-09)';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'items_guard' and tgrelid = 'public.items'::regclass and not tgisinternal) then
    raise exception '23 needs 11-listing-guards.sql (items_guard)';
  end if;
  foreach t in array array['item_locations', 'location_offsets', 'loan_meeting_places', 'geocode_usage', 'geocode_budget'] loop
    if to_regclass('public.' || t) is not null then
      raise exception '23 looks already applied: public.% exists', t;
    end if;
  end loop;
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'items' and column_name in ('approx_lat', 'approx_lng', 'approx_step')) then
    raise exception '23 looks already applied: items.approx_* exists';
  end if;
  -- the city list must be empty before it is retired (block J)
  if to_regclass('public.places') is not null then
    if (select count(*) from public.places) > 0 then
      raise exception 'public.places has rows: stop and ask the database session before retiring it';
    end if;
  end if;
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'items' and column_name = 'place_id') then
    if exists (select 1 from public.items where place_id is not null) then
      raise exception 'an item still has place_id set: stop and ask the database session before retiring places';
    end if;
  end if;
end $pre$;

-- ------------------------------------------------------------------ A. item_locations (private)
create table public.item_locations (
  item_id    uuid primary key references public.items (id) on delete cascade,
  address    text not null check (char_length(btrim(address)) between 3 and 200 and address !~ '[\r\n]'),
  lat        numeric(8,6) not null check (lat between -90 and 90),
  lng        numeric(9,6) not null check (lng between -180 and 180),
  wide       boolean not null default false,   -- the public cell is 0.05 degree instead of 0.01
  updated_at timestamptz not null default now()
);
comment on table public.item_locations is
  'PRIVATE exact meeting address and point of a listing. A signed-in owner can only SELECT their own row; written only by set_item_location(). Never in a realtime publication.';

create function public.item_locations_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.item_id <> old.item_id then raise exception 'item_locations.item_id is immutable'; end if;
  new.updated_at := now();
  return new;
end $$;
create trigger item_locations_guard before update on public.item_locations
  for each row execute function public.item_locations_guard();

alter table public.item_locations enable row level security;
create policy item_locations_owner on public.item_locations for select to authenticated
  using (exists (select 1 from public.items i where i.id = item_locations.item_id and i.owner_id = (select auth.uid())));
revoke all on public.item_locations from public, anon, authenticated;
grant select on public.item_locations to authenticated;

-- ------------------------------------------------------------------ B. location_offsets (secret, per lender)
create table public.location_offsets (
  owner_id   uuid primary key references public.profiles (id) on delete cascade,
  u_lat      numeric not null check (u_lat >= -0.5 and u_lat < 0.5),
  u_lng      numeric not null check (u_lng >= -0.5 and u_lng < 0.5),
  created_at timestamptz not null default now()
);
comment on table public.location_offsets is
  'SECRET per-lender shift of the public grid (a fraction of a cell). Readable by nobody through the API; only the definer functions read it.';
alter table public.location_offsets enable row level security;
revoke all on public.location_offsets from public, anon, authenticated;

-- ------------------------------------------------------------------ C. public columns on items
alter table public.items
  add column approx_lat  numeric(4,2),
  add column approx_lng  numeric(5,2),
  add column approx_step numeric(3,2),
  add constraint items_approx_set  check ((approx_lat is null) = (approx_lng is null) and (approx_lat is null) = (approx_step is null)),
  add constraint items_approx_range check (approx_lat between -90 and 90 and approx_lng between -180 and 180),
  add constraint items_approx_step check (approx_step in (0.01, 0.05));
comment on column public.items.approx_lat  is 'Public: latitude of the centre of the listing''s grid cell (derived by the database; never client-writable).';
comment on column public.items.approx_lng  is 'Public: longitude of the centre of the listing''s grid cell (derived by the database; never client-writable).';
comment on column public.items.approx_step is 'Public: size of the grid cell in degrees, 0.01 (about 1 km) or 0.05 (about 5 km).';
comment on column public.items.city is 'Public area label of the approximate cell. Filled by the app; never a street address.';

-- ------------------------------------------------------------------ D. derivation (a client can never set approx)
-- Internal: the owner's secret offset (drawn once, on first use) and the cell of a point. EXECUTE for nobody.
create function public._location_cell(p_owner uuid, p_lat numeric, p_lng numeric, p_wide boolean)
returns table (lat numeric, lng numeric, step numeric)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_ulat numeric;
  v_ulng numeric;
  v_step numeric := case when coalesce(p_wide, false) then 0.05 else 0.01 end;
  v_lat numeric;
  v_lng numeric;
begin
  select o.u_lat, o.u_lng into v_ulat, v_ulng from public.location_offsets o where o.owner_id = p_owner;
  if not found then
    insert into public.location_offsets (owner_id, u_lat, u_lng)
      values (p_owner,
        (('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))::bit(48)::bigint / 281474976710656.0 - 0.5)::numeric,
        (('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))::bit(48)::bigint / 281474976710656.0 - 0.5)::numeric)
      on conflict (owner_id) do nothing;
    select o.u_lat, o.u_lng into v_ulat, v_ulng from public.location_offsets o where o.owner_id = p_owner;
  end if;
  v_lat := round(p_lat / v_step + v_ulat) * v_step;
  v_lng := round(p_lng / v_step + v_ulng) * v_step;
  -- A point exactly on the grid would be published as itself whatever the offset is (round(x / step + u) * step = x for |u| < 0.5):
  -- move such a cell one step, in a direction the offset decides. The error stays within one step. item_location_cell,
  -- set_item_location and the trigger all go through here, so they agree.
  if v_lat = p_lat then v_lat := v_lat + v_step * (case when v_ulat < 0 then -1 else 1 end); end if;
  if v_lng = p_lng then v_lng := v_lng + v_step * (case when v_ulng < 0 then -1 else 1 end); end if;
  v_lat := least(90, greatest(-90, v_lat));
  if v_lng > 180 then v_lng := v_lng - 360; end if;
  if v_lng < -180 then v_lng := v_lng + 360; end if;
  lat := v_lat; lng := v_lng; step := v_step;
  return next;
end $$;

-- Internal: the point to use for an address. If the caller already has a listing with the same normalised address within about
-- 200 m of this point, that listing's stored point is reused, so one spot found by different input paths gives one point (and
-- one public cell). The rule includes the item's own current row. Both item_location_cell and set_item_location call this, so
-- the cell the app labels is the cell the database saves.
create function public._resolve_location(p_owner uuid, p_address text, p_lat numeric, p_lng numeric)
returns table (lat numeric, lng numeric)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_lat numeric := round(p_lat, 6);
  v_lng numeric := round(p_lng, 6);
  r record;
begin
  select l.lat as rlat, l.lng as rlng into r
    from public.item_locations l
    join public.items i on i.id = l.item_id
   where i.owner_id = p_owner
     and lower(regexp_replace(btrim(l.address), '\s+', ' ', 'g')) = lower(regexp_replace(btrim(p_address), '\s+', ' ', 'g'))
     and abs(l.lat - v_lat) <= 0.002
     and abs(l.lng - v_lng) <= 0.003
   order by l.updated_at desc, l.item_id
   limit 1;
  if found then lat := r.rlat; lng := r.rlng; else lat := v_lat; lng := v_lng; end if;
  return next;
end $$;

-- BEFORE INSERT / UPDATE OF approx_*: the three public columns always come from item_locations (NULL when there is no row,
-- and always NULL on insert). A value a client sent is replaced.
create function public.items_approx_point() returns trigger
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  l record;
  c record;
begin
  select il.lat as llat, il.lng as llng, il.wide as lwide into l from public.item_locations il where il.item_id = new.id;
  if found then
    select * into c from public._location_cell(new.owner_id, l.llat, l.llng, l.lwide);
    new.approx_lat := c.lat; new.approx_lng := c.lng; new.approx_step := c.step;
  else
    new.approx_lat := null; new.approx_lng := null; new.approx_step := null;
  end if;
  return new;
end $$;
create trigger items_approx_point before insert or update of approx_lat, approx_lng, approx_step on public.items
  for each row execute function public.items_approx_point();

-- AFTER every change of item_locations: bring the item's public cell up to date. The UPDATE runs only when the cell moves, so
-- items.updated_at does not move for a save inside the same cell. In the cascade of an item delete it finds 0 rows.
create function public.item_locations_sync() returns trigger
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  c record;
  v_owner uuid;
begin
  if tg_op = 'DELETE' then
    update public.items i set approx_lat = null, approx_lng = null, approx_step = null
     where i.id = old.item_id and i.approx_lat is not null;
    return old;
  end if;
  select i.owner_id into v_owner from public.items i where i.id = new.item_id;
  if v_owner is null then return new; end if;
  select * into c from public._location_cell(v_owner, new.lat, new.lng, new.wide);
  update public.items i set approx_lat = c.lat, approx_lng = c.lng, approx_step = c.step
   where i.id = new.item_id and (i.approx_lat, i.approx_lng, i.approx_step) is distinct from (c.lat, c.lng, c.step);
  return new;
end $$;
create trigger item_locations_sync after insert or update or delete on public.item_locations
  for each row execute function public.item_locations_sync();

-- ------------------------------------------------------------------ E. item_location_cell
create function public.item_location_cell(p_address text, p_lat numeric, p_lng numeric)
returns table (lat numeric, lng numeric, wide_lat numeric, wide_lng numeric)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  uid uuid := auth.uid();
  p record;
  f record;
  w record;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  if p_lat is null or p_lng is null or not (p_lat between -90 and 90) or not (p_lng between -180 and 180) then
    raise exception 'location_invalid: the point is outside the map';
  end if;
  select * into p from public._resolve_location(uid, p_address, p_lat, p_lng);
  select * into f from public._location_cell(uid, p.lat, p.lng, false);
  select * into w from public._location_cell(uid, p.lat, p.lng, true);
  lat := f.lat; lng := f.lng; wide_lat := w.lat; wide_lng := w.lng;
  return next;
end $$;

-- ------------------------------------------------------------------ F. set_item_location
create function public.set_item_location(
  p_item uuid, p_address text, p_lat numeric, p_lng numeric, p_wide boolean,
  p_area text, p_cell_lat numeric, p_cell_lng numeric)
returns table (approx_lat numeric, approx_lng numeric, approx_step numeric)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  uid uuid := auth.uid();
  v_area text := btrim(p_area);
  v_addr text := btrim(p_address);
  v_wide boolean := coalesce(p_wide, false);
  p record;
  c record;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  if v_area is null or char_length(v_area) not between 1 and 80 or v_area ~ '[\r\n]' then
    raise exception 'area_invalid: the area label must be 1 to 80 characters on one line';
  end if;
  if v_addr is null or char_length(v_addr) not between 3 and 200 or v_addr ~ '[\r\n]' then
    raise exception 'address_invalid: the address must be 3 to 200 characters on one line';
  end if;
  if p_lat is null or p_lng is null or not (p_lat between -90 and 90) or not (p_lng between -180 and 180) then
    raise exception 'location_invalid: the point is outside the map';
  end if;
  -- the same answer for a missing item and somebody else's item
  perform 1 from public.items i where i.id = p_item and i.owner_id = uid for no key update;
  if not found then raise exception 'location_not_owner: this is not your listing'; end if;
  select * into p from public._resolve_location(uid, v_addr, p_lat, p_lng);
  select * into c from public._location_cell(uid, p.lat, p.lng, v_wide);
  if c.lat is distinct from p_cell_lat or c.lng is distinct from p_cell_lng then
    raise exception 'area_cell_changed: the area label was made for another cell; look it up again';
  end if;
  update public.items i set city = v_area where i.id = p_item and i.city is distinct from v_area;
  insert into public.item_locations as il (item_id, address, lat, lng, wide)
    values (p_item, v_addr, p.lat, p.lng, v_wide)
    on conflict (item_id) do update
      set address = excluded.address, lat = excluded.lat, lng = excluded.lng, wide = excluded.wide;
  return query select i.approx_lat, i.approx_lng, i.approx_step from public.items i where i.id = p_item;
end $$;

-- ------------------------------------------------------------------ G. the borrower's meeting place (snapshot)
create table public.loan_meeting_places (
  loan_id   uuid primary key references public.loans (id) on delete cascade,
  address   text not null check (char_length(address) between 3 and 200),
  shared_at timestamptz not null default now()
);
comment on table public.loan_meeting_places is
  'The address text the lender shared with the borrower: a snapshot taken at approval, readable only through loan_meeting_place() while the loan is approved or handed_off, deleted when the loan closes. Never in realtime.';
alter table public.loan_meeting_places enable row level security;
revoke all on public.loan_meeting_places from public, anon, authenticated;

create function public.loans_meeting_place() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'approved' then
    insert into public.loan_meeting_places as m (loan_id, address)
      select new.id, l.address from public.item_locations l where l.item_id = new.item_id
      on conflict (loan_id) do update set address = excluded.address, shared_at = now();
  elsif new.status in ('returned', 'damaged', 'declined', 'cancelled') then
    delete from public.loan_meeting_places m where m.loan_id = new.id;
  end if;
  return null;
end $$;
create trigger loans_meeting_place after update of status on public.loans
  for each row when (old.status is distinct from new.status)
  execute function public.loans_meeting_place();

create function public.loan_meeting_place(p_loan uuid)
returns table (address text)
language sql stable security definer set search_path = '' as $$
  select m.address
    from public.loans l
    join public.loan_meeting_places m on m.loan_id = l.id
   where l.id = p_loan
     and (select auth.uid()) in (l.borrower_id, l.lender_id)
     and l.status in ('approved', 'handed_off')
$$;

create function public.share_meeting_place(p_loan uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  uid uuid := auth.uid();
  v_status text;
  v_item uuid;
  v_addr text;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  select l.status::text, l.item_id into v_status, v_item from public.loans l where l.id = p_loan and l.lender_id = uid for no key update;   -- a concurrent close waits and then deletes the snapshot this call writes; no key update lets message inserts (key share) through
  if not found then raise exception 'meeting_not_lender: only the lender can share the meeting place'; end if;
  if v_status not in ('approved', 'handed_off') then
    raise exception 'meeting_not_open: the meeting place is shared while the loan is approved or out';
  end if;
  select il.address into v_addr from public.item_locations il where il.item_id = v_item;
  if v_addr is null then raise exception 'meeting_place_missing: set a meeting place on the listing first'; end if;
  insert into public.loan_meeting_places as m (loan_id, address) values (p_loan, v_addr)
    on conflict (loan_id) do update set address = excluded.address, shared_at = now();
end $$;

-- ------------------------------------------------------------------ H. map_points
-- The map's points with the list's rules (lib/data/catalogue.ts listItems): not hidden; category equality; Free = is_free; Ready =
-- available and nobody waiting or offered (19's rule, copied not called); q is normalised like ilikePattern (whitespace collapsed,
-- trimmed, cut to 80 characters, backslash, percent and underscore escaped, the PostgREST wildcard star turned into a space) and
-- matched with ilike on title, description and city. It never touches item_locations or location_offsets: only items with a public
-- cell appear. Newest first (created_at desc, id desc); total is the number of matching items before the limit.
-- Optional bounding box (all four or none): the public cell CENTRE must lie inside it; west <= east and south <= north (no
-- antimeridian), else bbox_invalid.
create function public.map_points(
  p_q text default null, p_category text default null, p_free boolean default false, p_ready boolean default false,
  p_limit integer default 1000,
  p_west numeric default null, p_south numeric default null, p_east numeric default null, p_north numeric default null)
returns table (id uuid, title text, lat numeric, lng numeric, step numeric, total integer)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_text  text;
  v_pat   text;
  v_limit integer := least(greatest(coalesce(p_limit, 1000), 1), 1000);
  v_box   boolean := p_west is not null or p_south is not null or p_east is not null or p_north is not null;
begin
  if v_box and (p_west is null or p_south is null or p_east is null or p_north is null
                or p_west < -180 or p_east > 180 or p_south < -90 or p_north > 90
                or p_west > p_east or p_south > p_north) then
    raise exception 'bbox_invalid: west, south, east and north must all be given, inside the map, west <= east and south <= north';
  end if;
  v_text := left(btrim(regexp_replace(coalesce(p_q, ''), '\s+', ' ', 'g')), 80);
  if v_text <> '' then
    v_pat := '%' || replace(replace(replace(replace(v_text, '\', '\\'), '%', '\%'), '_', '\_'), '*', ' ') || '%';
  end if;
  return query
    select i.id, i.title, i.approx_lat, i.approx_lng, i.approx_step, (count(*) over ())::integer
      from public.items i
     where i.approx_lat is not null
       and i.status <> 'hidden'
       and (p_category is null or i.category = p_category)
       and (not coalesce(p_free, false) or i.is_free)
       and (not coalesce(p_ready, false)
            or (i.status = 'available'
                and not exists (select 1 from public.queue_entries q
                                 where q.item_id = i.id and q.status in ('waiting', 'offered'))))
       and (v_pat is null or i.title ilike v_pat or i.description ilike v_pat or i.city ilike v_pat)
       and (not v_box or (i.approx_lat between p_south and p_north and i.approx_lng between p_west and p_east))
     order by i.created_at desc, i.id desc
     limit v_limit;
end $$;

-- ------------------------------------------------------------------ I. geocoding quota
create table public.geocode_usage (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day     date not null,
  kind    text not null check (kind in ('search', 'reverse', 'label')),
  n       integer not null check (n >= 0),
  primary key (user_id, day, kind)
);
create table public.geocode_budget (
  day  date not null,
  kind text not null check (kind in ('search', 'reverse', 'label')),
  n    integer not null check (n >= 0),
  primary key (day, kind)
);
alter table public.geocode_usage enable row level security;
alter table public.geocode_budget enable row level security;
revoke all on public.geocode_usage, public.geocode_budget from public, anon, authenticated;

-- geocode_take(kind): counts one provider call for the caller (per user, per UTC day) and for everybody (global, per UTC day).
-- true = go ahead; false = a cap is reached (the app answers rate_limited). Rows older than yesterday are purged on every call,
-- so a user id stays in these tables for at most two days.
--   Per user per day: search 60, reverse 10, label 20.
--   Global per day, from an ASSUMED provider quota Q = 1000 requests a day (Geoapify Free; superseded by 24: LocationIQ Free, 5000/day; the real figure is NOT verified here and
--   is believed to be higher, so this is deliberately conservative): search 0.70 Q = 700, reverse 0.10 Q = 100, label 0.15 Q = 150.
--   The label share is reserved so that searches cannot block publishing. To change the quota, edit the three numbers marked
--   GLOBAL CAPS below and re-run this function definition (create or replace is not used: drop it, then create it again).
create function public.geocode_take(p_kind text) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  uid uuid := auth.uid();
  v_day date := (now() at time zone 'utc')::date;
  v_user_cap integer;
  v_global_cap integer;
  v_n integer;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  if p_kind is null or p_kind not in ('search', 'reverse', 'label') then
    raise exception 'geocode_kind_invalid: kind must be search, reverse or label';
  end if;
  v_user_cap   := case p_kind when 'search' then 60  when 'reverse' then 10  else 20  end;
  v_global_cap := case p_kind when 'search' then 700 when 'reverse' then 100 else 150 end;   -- GLOBAL CAPS (assumed Q = 1000 a day)

  delete from public.geocode_usage  u where u.day < v_day - 1;
  delete from public.geocode_budget b where b.day < v_day - 1;

  insert into public.geocode_usage as u (user_id, day, kind, n) values (uid, v_day, p_kind, 1)
    on conflict (user_id, day, kind) do update set n = u.n + 1 where u.n < v_user_cap
    returning u.n into v_n;
  if not found then return false; end if;

  insert into public.geocode_budget as b (day, kind, n) values (v_day, p_kind, 1)
    on conflict (day, kind) do update set n = b.n + 1 where b.n < v_global_cap
    returning b.n into v_n;
  if not found then
    -- the global cap is reached: give this person's count back (they got no call)
    update public.geocode_usage u set n = u.n - 1 where u.user_id = uid and u.day = v_day and u.kind = p_kind;
    return false;
  end if;
  return true;
end $$;

-- ------------------------------------------------------------------ privileges of the functions
revoke execute on function
  public.item_locations_guard(), public.items_approx_point(), public.item_locations_sync(), public.loans_meeting_place(),
  public._location_cell(uuid, numeric, numeric, boolean), public._resolve_location(uuid, text, numeric, numeric)
  from public, anon, authenticated;
revoke execute on function
  public.item_location_cell(text, numeric, numeric),
  public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric),
  public.loan_meeting_place(uuid), public.share_meeting_place(uuid), public.geocode_take(text),
  public.map_points(text, text, boolean, boolean, integer, numeric, numeric, numeric, numeric)
  from public, anon, authenticated;
grant execute on function
  public.item_location_cell(text, numeric, numeric),
  public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric),
  public.loan_meeting_place(uuid), public.share_meeting_place(uuid), public.geocode_take(text)
  to authenticated;
grant execute on function
  public.map_points(text, text, boolean, boolean, integer, numeric, numeric, numeric, numeric)
  to anon, authenticated;

-- ------------------------------------------------------------------ J. retire the city list
drop trigger if exists items_place_city on public.items;
drop function if exists public.items_place_city();
drop function if exists public.place_item_counts_filtered(text, boolean, boolean);
drop function if exists public.place_item_ids(integer, text, boolean, boolean, integer);
drop function if exists public.search_places(text);
drop function if exists public.place_item_counts(text);
drop index if exists public.items_place_idx;
alter table public.items drop column if exists place_id;
drop table if exists public.places;

-- ------------------------------------------------------------------ K. self-check (catalogue queries only)
do $check$
declare
  t text;
  f text;
  v text;
  v2 text;
  k integer;
  sigs text[] := array[
    'public.item_location_cell(text, numeric, numeric)',
    'p_address,p_lat,p_lng,lat,lng,wide_lat,wide_lng',
    'text,numeric,numeric,numeric,numeric,numeric,numeric',
    'public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)',
    'p_item,p_address,p_lat,p_lng,p_wide,p_area,p_cell_lat,p_cell_lng,approx_lat,approx_lng,approx_step',
    'uuid,text,numeric,numeric,boolean,text,numeric,numeric,numeric,numeric,numeric',
    'public.loan_meeting_place(uuid)',
    'p_loan,address',
    'uuid,text',
    'public.map_points(text, text, boolean, boolean, integer, numeric, numeric, numeric, numeric)',
    'p_q,p_category,p_free,p_ready,p_limit,p_west,p_south,p_east,p_north,id,title,lat,lng,step,total',
    'text,text,boolean,boolean,integer,numeric,numeric,numeric,numeric,uuid,text,numeric,numeric,numeric,integer'];
begin
  -- the five tables: RLS on, nothing for anon, authenticated only SELECT on item_locations, no realtime
  foreach t in array array['item_locations', 'location_offsets', 'loan_meeting_places', 'geocode_usage', 'geocode_budget'] loop
    if not (select relrowsecurity from pg_class where oid = ('public.' || t)::regclass) then
      raise exception 'RLS is off on public.%', t;
    end if;
    if has_table_privilege('anon', 'public.' || t, 'select,insert,update,delete,truncate,references,trigger,maintain') then
      raise exception 'anon has a privilege on public.%', t;
    end if;
    if has_table_privilege('authenticated', 'public.' || t, 'insert,update,delete,truncate,references,trigger,maintain') then
      raise exception 'authenticated can write public.%', t;
    end if;
    if t <> 'item_locations' and has_table_privilege('authenticated', 'public.' || t, 'select') then
      raise exception 'authenticated can read public.%', t;
    end if;
    if exists (select 1 from pg_publication_tables where schemaname = 'public' and tablename = t) then
      raise exception 'public.% is in a realtime publication', t;
    end if;
    if (select count(*) from pg_policies where schemaname = 'public' and tablename = t) <> (case when t = 'item_locations' then 1 else 0 end) then
      raise exception 'public.% has the wrong number of policies', t;
    end if;
  end loop;
  if not has_table_privilege('authenticated', 'public.item_locations', 'select')
     or not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'item_locations'
                    and policyname = 'item_locations_owner' and cmd = 'SELECT' and roles = '{authenticated}') then
    raise exception 'item_locations must have exactly the owner SELECT policy for authenticated';
  end if;
  -- column types
  if (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'items'
        and ((column_name = 'approx_lat' and numeric_precision = 4 and numeric_scale = 2)
          or (column_name = 'approx_lng' and numeric_precision = 5 and numeric_scale = 2)
          or (column_name = 'approx_step' and numeric_precision = 3 and numeric_scale = 2))) <> 3 then
    raise exception 'items.approx_* have the wrong types';
  end if;
  if (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'item_locations'
        and ((column_name = 'lat' and numeric_precision = 8 and numeric_scale = 6)
          or (column_name = 'lng' and numeric_precision = 9 and numeric_scale = 6))) <> 2 then
    raise exception 'item_locations.lat / lng have the wrong types';
  end if;
  -- constraints
  if (select count(*) from pg_constraint where contype = 'c' and convalidated
        and ((conrelid = 'public.items'::regclass and conname in ('items_approx_set', 'items_approx_range', 'items_approx_step'))
          or (conrelid = 'public.item_locations'::regclass)
          or (conrelid = 'public.location_offsets'::regclass)
          or (conrelid = 'public.loan_meeting_places'::regclass)
          or (conrelid in ('public.geocode_usage'::regclass, 'public.geocode_budget'::regclass)))) < 13 then
    raise exception 'a check constraint is missing';
  end if;
  -- triggers
  if (select count(*) from pg_trigger where not tgisinternal and tgenabled = 'O'
        and ((tgname = 'items_approx_point' and tgrelid = 'public.items'::regclass)
          or (tgname in ('item_locations_guard', 'item_locations_sync') and tgrelid = 'public.item_locations'::regclass)
          or (tgname = 'loans_meeting_place' and tgrelid = 'public.loans'::regclass))) <> 4 then
    raise exception 'a trigger of 23 is missing or disabled';
  end if;
  -- the six public functions: exact input signature, exact result columns and types, definer, fixed search_path
  if to_regprocedure('public.item_location_cell(text, numeric, numeric)') is null
     or to_regprocedure('public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)') is null
     or to_regprocedure('public.loan_meeting_place(uuid)') is null
     or to_regprocedure('public.share_meeting_place(uuid)') is null
     or to_regprocedure('public.map_points(text, text, boolean, boolean, integer, numeric, numeric, numeric, numeric)') is null
     or to_regprocedure('public.geocode_take(text)') is null then
    raise exception 'a function of 23 is missing';
  end if;
  -- argument names (inputs and result columns) and the types of all of them, in order
  for k in 1 .. array_length(sigs, 1) / 3 loop
    f := sigs[(k - 1) * 3 + 1];
    select array_to_string(p.proargnames, ','),
           (select string_agg(format_type(u.t, null), ',' order by u.n) from unnest(p.proallargtypes) with ordinality as u(t, n))
      into v, v2
      from pg_proc p where p.oid = f::regprocedure;
    if v is distinct from sigs[(k - 1) * 3 + 2] or v2 is distinct from sigs[(k - 1) * 3 + 3] then
      raise exception '% has the wrong argument names (%) or types (%)', f, v, v2;
    end if;
  end loop;
  if (select proallargtypes from pg_proc where oid = 'public.share_meeting_place(uuid)'::regprocedure) is not null
     or (select prorettype::regtype::text from pg_proc where oid = 'public.share_meeting_place(uuid)'::regprocedure) <> 'void'
     or (select prorettype::regtype::text from pg_proc where oid = 'public.geocode_take(text)'::regprocedure) <> 'boolean'
     or (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname = 'map_points') <> 1 then
    raise exception 'share_meeting_place or geocode_take has the wrong result, or map_points has an overload';
  end if;
  foreach f in array array[
      'public.item_location_cell(text, numeric, numeric)',
      'public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)',
      'public.loan_meeting_place(uuid)', 'public.share_meeting_place(uuid)', 'public.map_points(text, text, boolean, boolean, integer, numeric, numeric, numeric, numeric)',
      'public.geocode_take(text)', 'public._location_cell(uuid, numeric, numeric, boolean)', 'public._resolve_location(uuid, text, numeric, numeric)',
      'public.items_approx_point()', 'public.item_locations_sync()', 'public.item_locations_guard()', 'public.loans_meeting_place()'] loop
    if not (select prosecdef from pg_proc where oid = f::regprocedure)
       or (select proconfig::text from pg_proc where oid = f::regprocedure) not like '%search_path%' then
      raise exception '% must be SECURITY DEFINER with a fixed search_path', f;
    end if;
    -- nobody gets EXECUTE through PUBLIC
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                where p.oid = f::regprocedure and a.grantee = 0) then
      raise exception '% is executable by PUBLIC', f;
    end if;
  end loop;
  -- who may execute what
  foreach f in array array[
      'public.item_location_cell(text, numeric, numeric)',
      'public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)',
      'public.loan_meeting_place(uuid)', 'public.share_meeting_place(uuid)', 'public.geocode_take(text)'] loop
    if has_function_privilege('anon', f::regprocedure, 'execute') or not has_function_privilege('authenticated', f::regprocedure, 'execute') then
      raise exception '% must be executable by authenticated only', f;
    end if;
  end loop;
  if not has_function_privilege('anon', 'public.map_points(text, text, boolean, boolean, integer, numeric, numeric, numeric, numeric)'::regprocedure, 'execute')
     or not has_function_privilege('authenticated', 'public.map_points(text, text, boolean, boolean, integer, numeric, numeric, numeric, numeric)'::regprocedure, 'execute') then
    raise exception 'map_points must be executable by anon and authenticated';
  end if;
  foreach f in array array[
      'public._location_cell(uuid, numeric, numeric, boolean)', 'public._resolve_location(uuid, text, numeric, numeric)',
      'public.items_approx_point()', 'public.item_locations_sync()', 'public.item_locations_guard()', 'public.loans_meeting_place()'] loop
    if has_function_privilege('anon', f::regprocedure, 'execute') or has_function_privilege('authenticated', f::regprocedure, 'execute') then
      raise exception '% must not be executable by users', f;
    end if;
  end loop;
  -- map_points: the status rules are in, the private tables are not
  v := pg_get_functiondef('public.map_points(text, text, boolean, boolean, integer, numeric, numeric, numeric, numeric)'::regprocedure);
  if v not like '%hidden%' or v not like '%waiting%' or v not like '%offered%'
     or v like '%item_locations%' or v like '%location_offsets%' then
    raise exception 'map_points must contain the hidden, waiting and offered rules and must not touch the private tables';
  end if;
  -- the city list is gone
  if to_regclass('public.places') is not null
     or exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'items' and column_name = 'place_id')
     or exists (select 1 from pg_trigger where tgname = 'items_place_city')
     or exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace
                 and proname in ('search_places', 'place_item_counts', 'place_item_counts_filtered', 'place_item_ids', 'items_place_city')) then
    raise exception 'the city list was not fully retired';
  end if;
  raise notice '23: applied. item_locations, location_offsets, loan_meeting_places, geocode_usage, geocode_budget and items.approx_* exist; places is retired.';
end $check$;

commit;
