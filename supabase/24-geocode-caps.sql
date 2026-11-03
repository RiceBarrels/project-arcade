-- project-arcade: new daily caps for geocode_take (the listing form's address step becomes a map picker: "Use this spot" reverse-geocodes
-- once, so reverse calls per listing go up). Run by hand in the Supabase SQL editor (project-arcade, NOT huarencars) AFTER 23.
-- NOT executed anywhere yet. Undo: 24-geocode-caps-rollback.sql (restores the 23 caps: user search 60, reverse 10, label 20; global
-- from Q = 1000).
--
-- Only the numbers change; the signature, the grants and the logic of geocode_take(p_kind text) returns boolean are exactly those
-- of 23. CREATE OR REPLACE keeps the function's privileges (authenticated only); they are asserted again below and in the self-check.
--
--   Per user per UTC day:  search 60,  reverse 40 (was 10),  label 20.
--   Global per UTC day, from the provider quota Q, with the same split as in 23:
--       search = Q * 50 / 100,  reverse = Q * 30 / 100,  label = Q * 15 / 100   (integer arithmetic; the rest, 5 %, is headroom).
--       (23 used 70 / 10 / 15. The reverse share is larger now because picking a spot on the map is the main way to set an address.)
--   Q is ONE constant: v_q at the top of the function. It is 5000 here: LocationIQ Free, 5000 requests a day per the owner's dashboard, 2026-11-03
--   (the plan also has 2 requests a second and 60 a minute, which the app handles). If the provider or the plan changes, set the new number (the provider's dashboard shows it) and re-apply, and keep Q at or below the
--   quota: the cap is what protects the free plan from running out. The self-check refuses a Q outside 100 .. 100000 (a typo guard). With Q = 5000: search 2500, reverse 1500, label 750.
--   Note for tuning: at Q = 5000 the global reverse budget (1500) is used up by 37 users who each take their full 40, after which
--   every "Use this spot" is refused until the next UTC day. Change the three percentages in the function (and in the self-check)
--   if the map picker is used more than expected.
--   The behaviour test (group 23f) reads Q from this file's function text (the line starting "v_q constant integer :=") and checks the
--   caps it implies, so changing Q here needs no change in the test.
begin;

do $pre$
begin
  if to_regprocedure('public.geocode_take(text)') is null or to_regclass('public.geocode_budget') is null then
    raise exception '24 needs 23-item-locations.sql (geocode_take and geocode_budget)';
  end if;
end $pre$;

create or replace function public.geocode_take(p_kind text) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  -- geocode-caps-24 marker (the behaviour test and the self-check look for this text)
  v_q constant integer := 5000;     -- provider daily quota Q: LocationIQ Free, 5000/day per the owner's dashboard, 2026-11-03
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
  v_user_cap   := case p_kind when 'search' then 60 when 'reverse' then 40 else 20 end;
  v_global_cap := case p_kind when 'search' then v_q * 50 / 100 when 'reverse' then v_q * 30 / 100 else v_q * 15 / 100 end;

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

revoke execute on function public.geocode_take(text) from public, anon, authenticated;
grant execute on function public.geocode_take(text) to authenticated;

do $check$
declare
  v text := pg_get_functiondef('public.geocode_take(text)'::regprocedure);
  q integer := substring(pg_get_functiondef('public.geocode_take(text)'::regprocedure) from 'v_q constant integer := ([0-9]+)')::integer;
begin
  -- Q is the provider's daily quota: a typo (0, a missing or an extra digit) must not reach production
  if q is null or q not between 100 and 100000 then
    raise exception 'v_q must be a whole number between 100 and 100000 (the provider daily quota); the function has %', q;
  end if;
  if not (select prosecdef from pg_proc where oid = 'public.geocode_take(text)'::regprocedure)
     or (select proconfig::text from pg_proc where oid = 'public.geocode_take(text)'::regprocedure) not like '%search_path%'
     or (select prorettype::regtype::text from pg_proc where oid = 'public.geocode_take(text)'::regprocedure) <> 'boolean' then
    raise exception 'geocode_take must stay SECURITY DEFINER, with a fixed search_path, returning boolean';
  end if;
  if has_function_privilege('anon', 'public.geocode_take(text)'::regprocedure, 'execute')
     or not has_function_privilege('authenticated', 'public.geocode_take(text)'::regprocedure, 'execute')
     or exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                 where p.oid = 'public.geocode_take(text)'::regprocedure and a.grantee = 0) then
    raise exception 'geocode_take must be executable by authenticated only';
  end if;
  if v not like '%geocode-caps-24 marker%' or v not like '%v_q constant integer :=%'
     or v not like '%when ''search'' then 60 when ''reverse'' then 40 else 20 end%'
     or v not like '%v_q * 50 / 100%' or v not like '%v_q * 30 / 100%' or v not like '%v_q * 15 / 100%' then
    raise exception 'geocode_take does not contain the 24 caps';
  end if;
  raise notice '24: applied. Per user per day: search 60, reverse 40, label 20. Global caps: search %, reverse %, label % (Q = %).', q * 50 / 100, q * 30 / 100, q * 15 / 100, q;
end $check$;

commit;
