-- project-arcade: exact meeting spots for signed-in members (owner request and tab answers, 2026-12-20). Run by hand in the
-- Supabase SQL editor (project-arcade, NOT huarencars). NOT executed anywhere yet. Undo: 31-exact-spots-rollback.sql.
-- Needs 23-item-locations.sql (item_locations) and 26-conversations.sql (blocks, _blocked). Independent of 24, 25 and 27 to 29.
-- (30 was a content-pages batch that was rolled back and never committed; the number is skipped so a production database that
-- briefly had it is not confused with this file.) ROLLBACK ORDER: undo 31 before 23 or 26 (plpgsql keeps no dependency on the
-- tables and functions it uses, so undoing either of those first leaves item_spots failing at call time).
--
-- What changes
--   The owner's decisions (2026-12-20): a signed-in member sees a listing's exact meeting spot (the pin on the home map and on
--   the item page), at full stored precision (no rounding); a visitor who is not signed in keeps the public cell
--   (items.approx_*, about 1 km, or 5 km for a wide listing); a member blocked by the lender, or who blocked the lender,
--   also keeps the cell; the written address stays as it is (the borrower's, while the loan is approved or handed off:
--   23's loan_meeting_place). Every existing listing switches at once (no per-listing opt-in).
--
--   item_spots(p_ids uuid[]) returns (id, lat, lng)    authenticated only. The exact point of each listed item that is on the
--                             public map (status not hidden and a public cell, the same rule as map_points), whose lender
--                             and the caller have no block between them either way (26's _blocked), at most 1000 ids per
--                             call. No address, no wide flag, no owner. anon and public cannot execute it.
--                             Only a real member: an anonymous Auth user, or one without a profile that confirmed 18 or
--                             older (the rule 28 uses for messages), gets not_signed_in / spots_not_member, and the app
--                             shows them the cells (lib/data/spots.ts).
--
--   NOTHING ELSE CHANGES: item_locations stays private (only its owner reads the row; this function is the one way to its
--   points); map_points, the public cells, the area labels, the meeting-place snapshot and geocode_take are not touched.
--
-- Privacy limits that come with it (the privacy page needs a redraft before this ships, 5号): any signed-in adult member
-- without a block can read the exact spot of every visible listing (the point, which is often the lender's home); the
-- operator could already. A block hides future spots, not ones a member already saw.
--
-- One transaction. The self-check at the end reads the catalogue only (no probe rows).
begin;

-- ------------------------------------------------------------------ pre-check
do $pre$
begin
  if to_regclass('public.item_locations') is null or to_regclass('public.items') is null then
    raise exception '31 needs 23-item-locations.sql (item_locations)';
  end if;
  if to_regprocedure('public._blocked(uuid, uuid)') is null or to_regclass('public.blocks') is null then
    raise exception '31 needs 26-conversations.sql (blocks, _blocked)';
  end if;
  if to_regprocedure('public.item_spots(uuid[])') is not null then
    raise exception '31 looks already applied: public.item_spots(uuid[]) exists';
  end if;
end $pre$;

-- ------------------------------------------------------------------ item_spots
create function public.item_spots(p_ids uuid[])
returns table (id uuid, lat numeric, lng numeric)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare
  uid uuid := (select auth.uid());
begin
  if uid is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) then
    raise exception 'not_signed_in: exact meeting spots are for signed-in members';
  end if;
  if not exists (select 1 from public.profiles p where p.id = uid and p.over_18_confirmed) then
    raise exception 'spots_not_member: exact meeting spots are for members who confirmed they are 18 or older';
  end if;
  if p_ids is null or cardinality(p_ids) = 0 then
    return;
  end if;
  if cardinality(p_ids) > 1000 then
    raise exception 'spots_too_many: at most 1000 ids per call';
  end if;
  return query
    select l.item_id, l.lat, l.lng
      from public.item_locations l
      join public.items i on i.id = l.item_id
     where l.item_id = any (p_ids)
       and i.status <> 'hidden'
       and i.approx_lat is not null
       and not public._blocked(uid, i.owner_id);
end $$;

comment on function public.item_spots(uuid[]) is
  'Exact meeting points (no address) of listings on the public map, for signed-in adult members with no block either way with the lender (owner decisions 2026-12-20). The home map and the item page; anon keeps items.approx_*.';

revoke execute on function public.item_spots(uuid[]) from public, anon, authenticated;
grant execute on function public.item_spots(uuid[]) to authenticated;

-- ------------------------------------------------------------------ self-check (catalogue queries only)
do $check$
declare
  v_def text;
begin
  if to_regprocedure('public.item_spots(uuid[])') is null then
    raise exception '31 self-check: item_spots(uuid[]) is missing';
  end if;
  if has_function_privilege('anon', 'public.item_spots(uuid[])', 'execute') then
    raise exception '31 self-check: anon can execute item_spots';
  end if;
  if not has_function_privilege('authenticated', 'public.item_spots(uuid[])', 'execute') then
    raise exception '31 self-check: authenticated cannot execute item_spots';
  end if;
  select pg_get_functiondef('public.item_spots(uuid[])'::regprocedure) into v_def;
  if position('SECURITY DEFINER' in v_def) = 0 or position('search_path TO ''''' in v_def) = 0 then
    raise exception '31 self-check: item_spots must be security definer with an empty search_path';
  end if;
  if position('public._blocked(uid, i.owner_id)' in v_def) = 0 or position('i.approx_lat is not null' in v_def) = 0
     or position('over_18_confirmed' in v_def) = 0 then
    raise exception '31 self-check: item_spots must check blocks, the public cell and the 18+ profile';
  end if;
  -- _blocked stays closed to API roles (26); item_spots, the definer, is its only caller here.
  if has_function_privilege('anon', 'public._blocked(uuid, uuid)', 'execute')
     or has_function_privilege('authenticated', 'public._blocked(uuid, uuid)', 'execute') then
    raise exception '31 self-check: _blocked is executable by an API role';
  end if;
  -- item_locations itself stays private: nothing new for anon, only the owner policy for authenticated (23).
  if has_table_privilege('anon', 'public.item_locations', 'select')
     or (select count(*) from pg_policies where schemaname = 'public' and tablename = 'item_locations') <> 1 then
    raise exception '31 self-check: item_locations privileges changed';
  end if;
end $check$;

commit;

-- ------------------------------------------------------------------ after commit (read-only checks, optional)
-- As a signed-in member in the app, the home map shows pins; signed out, it shows the shaded areas.
-- In the SQL editor (runs as postgres with no auth.uid(), so it raises not_signed_in, which is the expected answer here):
--   select * from public.item_spots(array[]::uuid[]);
