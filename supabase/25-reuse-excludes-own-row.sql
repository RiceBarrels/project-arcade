-- project-arcade: the reuse rule of 23 no longer undoes a lender's own fine-tuning of the map pin. Run by hand in the Supabase SQL editor
-- (project-arcade, NOT huarencars) AFTER 23. NOT executed anywhere yet. Undo: 25-reuse-excludes-own-row-rollback.sql (back to 23's rule).
--
-- WHAT CHANGES. In 23, _resolve_location reused the stored point of ANY listing of the same owner with the same normalised address within
-- about 200 m, the listing being saved included. With the map picker a lender fine-tunes the pin by 50 to 150 m on edit, and the rule
-- silently put it back. Now the reuse comes from the owner's OTHER listings only; the listing's own current row is not a candidate:
--   * a second listing at the same address (spacing and case aside), within about 200 m of a first one, still gets the first one's point,
--     so both stay in ONE public cell. That is the point of the rule: two listings of one lender at one address must not show two cells,
--     because two cells would tell a watcher the true spot is near the edge between them.
--   * a lender who moves the pin of ONE listing (no other listing of theirs at that address) gets exactly the pin they chose.
--   * a lender with two listings at one address who moves one pin of them is still snapped to the other's point (the preview shows the
--     snapped cell, because preview and save use the same rule). To move one of them apart, change the address text as well.
--
-- SIGNATURES (the old ones are REPLACED, no overloads; calls with three arguments keep working through the default):
--   public.item_location_cell(p_address text, p_lat numeric, p_lng numeric, p_item uuid default null)   was three arguments
--   public._resolve_location(p_owner uuid, p_address text, p_lat numeric, p_lng numeric, p_item uuid default null)   was four
--   public.set_item_location(...)  same signature as in 23; only the body passes p_item on (CREATE OR REPLACE keeps its privileges).
-- Same return columns, same grants as in 23 (item_location_cell: authenticated; _resolve_location: nobody).
-- The app MUST pass p_item in the preview (item_location_cell) of an existing listing: without it a fine-tune that crosses a cell edge is
-- previewed as the old cell, and set_item_location then refuses the save with area_cell_changed.
-- p_item is the listing being edited. The app passes it when it previews the cell of an EXISTING listing, so that the preview equals what
-- set_item_location(p_item, ...) will save. Without p_item the preview is the one for a NEW listing (every listing of the owner counts,
-- the same as before 25). p_item needs no ownership check here: only the caller's own listings are ever looked at (i.owner_id =
-- p_owner), so another person's id excludes nothing and shows nothing.
--
-- PRIVACY, what stays and what is new. The public cell is round(point / step + secret offset) * step with a per-owner offset that nobody
-- but the database knows; a different point does not reveal the offset, and a lender could always probe their own offset with the
-- preview (it is their own grid). New residual: if a lender fine-tunes a listing and the new pin is in another cell, someone who kept the
-- listing's earlier public cell learns that the true spot is near the edge between the two cells, about as close as the distance the pin
-- moved (50 to 150 m). That is the lender's own choice, it needs a watcher with history, and the cells themselves stay as coarse as before.
-- Re-geocoding the same address by a different path is still absorbed by the reuse within 200 m when another listing is at that address;
-- for the SAME listing the new point simply wins.
--
-- NOTHING ELSE CHANGES: item_locations, the triggers, map_points, the meeting place and geocode_take (including 24) are not touched.
begin;

do $pre$
begin
  if to_regprocedure('public.item_location_cell(text, numeric, numeric, uuid)') is not null
     or to_regprocedure('public._resolve_location(uuid, text, numeric, numeric, uuid)') is not null then
    raise exception '25 is already applied (item_location_cell or _resolve_location has its p_item argument); to run it again, undo it first with 25-reuse-excludes-own-row-rollback.sql';
  end if;
  if to_regclass('public.item_locations') is null
     or to_regprocedure('public.item_location_cell(text, numeric, numeric)') is null
     or to_regprocedure('public._resolve_location(uuid, text, numeric, numeric)') is null
     or to_regprocedure('public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)') is null then
    raise exception '25 needs 23-item-locations.sql (item_locations, item_location_cell, _resolve_location and set_item_location with their 23 signatures)';
  end if;
end $pre$;

-- the old signatures go first, so that a call with three or four arguments can never be ambiguous
drop function public.item_location_cell(text, numeric, numeric);
drop function public._resolve_location(uuid, text, numeric, numeric);

-- Internal: the point to use for an address. The owner's OTHER listings with the same normalised address within about 200 m of this
-- point decide: the most recently updated one's stored point is reused. The listing p_item (the one being previewed or saved) is not
-- a candidate, so moving its own pin works. Without p_item every listing of the owner is a candidate, as in 23.
create function public._resolve_location(p_owner uuid, p_address text, p_lat numeric, p_lng numeric, p_item uuid default null)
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
     and (p_item is null or l.item_id <> p_item)
     and lower(regexp_replace(btrim(l.address), '\s+', ' ', 'g')) = lower(regexp_replace(btrim(p_address), '\s+', ' ', 'g'))
     and abs(l.lat - v_lat) <= 0.002
     and abs(l.lng - v_lng) <= 0.003
   order by l.updated_at desc, l.item_id
   limit 1;
  if found then lat := r.rlat; lng := r.rlng; else lat := v_lat; lng := v_lng; end if;
  return next;
end $$;

-- ------------------------------------------------------------------ E. item_location_cell (p_item added)
create function public.item_location_cell(p_address text, p_lat numeric, p_lng numeric, p_item uuid default null)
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
  select * into p from public._resolve_location(uid, p_address, p_lat, p_lng, p_item);
  select * into f from public._location_cell(uid, p.lat, p.lng, false);
  select * into w from public._location_cell(uid, p.lat, p.lng, true);
  lat := f.lat; lng := f.lng; wide_lat := w.lat; wide_lng := w.lng;
  return next;
end $$;

-- ------------------------------------------------------------------ F. set_item_location (same signature; passes p_item on)
create or replace function public.set_item_location(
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
  select * into p from public._resolve_location(uid, v_addr, p_lat, p_lng, p_item);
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

revoke execute on function public._resolve_location(uuid, text, numeric, numeric, uuid) from public, anon, authenticated;
revoke execute on function public.item_location_cell(text, numeric, numeric, uuid) from public, anon, authenticated;
grant execute on function public.item_location_cell(text, numeric, numeric, uuid) to authenticated;
revoke execute on function public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric) from public, anon;
grant execute on function public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric) to authenticated;

do $check$
declare
  v text;
  f text;
begin
  if to_regprocedure('public.item_location_cell(text, numeric, numeric)') is not null
     or to_regprocedure('public._resolve_location(uuid, text, numeric, numeric)') is not null then
    raise exception 'an old signature of item_location_cell or _resolve_location is still there';
  end if;
  if (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname in ('item_location_cell', '_resolve_location', 'set_item_location')) <> 3 then
    raise exception 'item_location_cell, _resolve_location and set_item_location must exist exactly once each (no overloads)';
  end if;
  foreach f in array array['public.item_location_cell(text, numeric, numeric, uuid)',
                           'public._resolve_location(uuid, text, numeric, numeric, uuid)',
                           'public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)'] loop
    if not (select prosecdef from pg_proc where oid = f::regprocedure)
       or (select proconfig::text from pg_proc where oid = f::regprocedure) not like '%search_path%' then
      raise exception '% must be SECURITY DEFINER with a fixed search_path', f;
    end if;
    if has_function_privilege('anon', f::regprocedure, 'execute')
       or exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where p.oid = f::regprocedure and a.grantee = 0) then
      raise exception '% must not be executable by anon or PUBLIC', f;
    end if;
  end loop;
  if not has_function_privilege('authenticated', 'public.item_location_cell(text, numeric, numeric, uuid)'::regprocedure, 'execute')
     or not has_function_privilege('authenticated', 'public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)'::regprocedure, 'execute') then
    raise exception 'item_location_cell and set_item_location must be executable by authenticated';
  end if;
  if has_function_privilege('authenticated', 'public._resolve_location(uuid, text, numeric, numeric, uuid)'::regprocedure, 'execute') then
    raise exception '_resolve_location must not be executable by authenticated';
  end if;
  if pg_get_function_arguments('public.item_location_cell(text, numeric, numeric, uuid)'::regprocedure) not like '%p_item uuid DEFAULT NULL::uuid'
     or pg_get_function_arguments('public._resolve_location(uuid, text, numeric, numeric, uuid)'::regprocedure) not like '%p_item uuid DEFAULT NULL::uuid' then
    raise exception 'p_item must be the last argument, optional, default null';
  end if;
  if pg_get_function_result('public.item_location_cell(text, numeric, numeric, uuid)'::regprocedure)
       <> 'TABLE(lat numeric, lng numeric, wide_lat numeric, wide_lng numeric)' then
    raise exception 'item_location_cell must return (lat, lng, wide_lat, wide_lng)';
  end if;
  v := pg_get_functiondef('public._resolve_location(uuid, text, numeric, numeric, uuid)'::regprocedure);
  if v not like '%(p_item is null or l.item_id <> p_item)%' then raise exception '_resolve_location does not exclude the listing''s own row'; end if;
  if pg_get_functiondef('public.item_location_cell(text, numeric, numeric, uuid)'::regprocedure) not like '%_resolve_location(uid, p_address, p_lat, p_lng, p_item)%'
     or pg_get_functiondef('public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)'::regprocedure) not like '%_resolve_location(uid, v_addr, p_lat, p_lng, p_item)%' then
    raise exception 'item_location_cell and set_item_location must pass p_item on';
  end if;
  raise notice '25: applied. item_location_cell(text, numeric, numeric, uuid default null); a listing''s own row no longer decides the point reuse.';
end $check$;

commit;
