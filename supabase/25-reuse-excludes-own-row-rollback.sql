-- project-arcade: undo 25-reuse-excludes-own-row.sql (back to the 23 rule: the reuse includes the listing's own row, and the three-argument
-- item_location_cell). By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed. ORDER: run this BEFORE
-- 23-item-locations-rollback.sql if both are to be undone. The app code of the edit flow passes p_item to item_location_cell: revert that first
-- (a call with four arguments fails after this file). Nothing is lost: no table changes.
begin;

do $pre$
begin
  if to_regprocedure('public.item_location_cell(text, numeric, numeric, uuid)') is null
     or to_regprocedure('public._resolve_location(uuid, text, numeric, numeric, uuid)') is null then
    raise exception 'the 25 signatures are not there: nothing to undo';
  end if;
end $pre$;

drop function public.item_location_cell(text, numeric, numeric, uuid);
drop function public._resolve_location(uuid, text, numeric, numeric, uuid);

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

revoke execute on function public._resolve_location(uuid, text, numeric, numeric) from public, anon, authenticated;
revoke execute on function public.item_location_cell(text, numeric, numeric) from public, anon, authenticated;
grant execute on function public.item_location_cell(text, numeric, numeric) to authenticated;
revoke execute on function public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric) from public, anon;
grant execute on function public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric) to authenticated;

do $check$
begin
  if to_regprocedure('public.item_location_cell(text, numeric, numeric, uuid)') is not null
     or to_regprocedure('public._resolve_location(uuid, text, numeric, numeric, uuid)') is not null then
    raise exception 'a 25 signature is still there';
  end if;
  if to_regprocedure('public.item_location_cell(text, numeric, numeric)') is null
     or to_regprocedure('public._resolve_location(uuid, text, numeric, numeric)') is null
     or pg_get_functiondef('public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)'::regprocedure) like '%p_lng, p_item)%' then
    raise exception 'the 23 functions were not restored';
  end if;
  if has_function_privilege('anon', 'public.item_location_cell(text, numeric, numeric)'::regprocedure, 'execute')
     or not has_function_privilege('authenticated', 'public.item_location_cell(text, numeric, numeric)'::regprocedure, 'execute')
     or has_function_privilege('authenticated', 'public._resolve_location(uuid, text, numeric, numeric)'::regprocedure, 'execute') then
    raise exception 'the grants of the 23 functions were not restored';
  end if;
  raise notice '25 undone: the 23 rule is back (the reuse includes the listing''s own row).';
end $check$;

commit;
