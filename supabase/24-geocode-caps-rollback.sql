-- project-arcade: undo 24-geocode-caps.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed.
-- Restores geocode_take as 23 created it: per user per day search 60, reverse 10, label 20; global search 700, reverse 100, label 150
-- (assumed Q = 1000). Counters already in geocode_usage / geocode_budget are untouched. The privileges stay (authenticated only).
begin;

create or replace function public.geocode_take(p_kind text) returns boolean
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

revoke execute on function public.geocode_take(text) from public, anon, authenticated;
grant execute on function public.geocode_take(text) to authenticated;

do $check$
declare v text := pg_get_functiondef('public.geocode_take(text)'::regprocedure);
begin
  if v like '%geocode-caps-24%' or v not like '%when ''reverse'' then 10%' or v not like '%when ''reverse'' then 100%' then
    raise exception 'geocode_take was not restored to the 23 caps';
  end if;
  if has_function_privilege('anon', 'public.geocode_take(text)'::regprocedure, 'execute')
     or not has_function_privilege('authenticated', 'public.geocode_take(text)'::regprocedure, 'execute') then
    raise exception 'geocode_take privileges are wrong';
  end if;
end $check$;
commit;
