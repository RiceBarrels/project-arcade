-- project-arcade: "ready now" items for the browse page, answered by the database. Needs only 01 to 09. Run by hand in the
-- Supabase SQL editor (project-arcade, NOT huarencars). NOT executed anywhere yet. Undo: 19-ready-items-rollback.sql.
-- Ships before batch G (APPLY-ORDER.md); it only adds functions and one index, nothing changes for the code that is live.
--
-- Problem: /browse?ready=1 has to show available items that nobody is queueing for. queue_entries is under RLS, so a visitor
-- cannot filter on it through the REST API. The app read the newest 180 available items, called item_queue_length once per
-- item, filtered in the server code and sliced to 60. With more than 120 queued items among those 180, older ready items were
-- never shown, and every cache refill cost 180 calls.
--
-- ready_item_ids(p_limit int default 60, p_category text default null, p_free boolean default false) returns table (id uuid)
--     The ids of items that are ready now, newest first (created_at desc, id desc as tie-break):
--       * status = 'available' (so a hidden item and an item that is out never appear; this is the same rule as the public
--         catalogue policy items_select, which hides status 'hidden' from everyone except the owner. The function runs with
--         the owner's rights and therefore ignores RLS, so it repeats the rule itself: it never looks at who is asking);
--       * no queue_entries row in status 'waiting' or 'offered' (the same statuses item_queue_length counts);
--       * category = p_category when p_category is given (NULL = any category);
--       * is_free = true when p_free is true (false or NULL = free and paid items).
--     The number of ids is least(greatest(p_limit, 1), 120); p_limit NULL means 60. Ids only: no person, no queue, nothing
--     that item_queue_length does not already make public (a queue length of 0). Order and limit are applied after the filters, so
--     with 500 queued items the newest ready items are still found.
--     The caller gets the ids and then reads the items through the normal REST query (RLS applies there).
--
-- item_queue_lengths(p_items uuid[]) returns table (item_id uuid, queue_length integer)
--     The batch version of item_queue_length, with exactly the same exposure (the number of waiting or offered entries per
--     item id; an unknown id gives 0). One row per distinct non-NULL id in the input, in no particular order. A NULL array
--     returns no rows. More than 200 ids in one call raises too_many_items.
--
-- Both: SECURITY DEFINER, STABLE, search_path '', EXECUTE for anon and authenticated, not for public.
-- Index: items_ready_idx, a partial index on (created_at desc, id desc) where status = 'available', so the newest-first scan for
-- ready items does not read the whole table (items_browse_idx starts with status and city, which does not serve this order).
-- The queue side already has queue_entries_item_idx (item_id, status, created_at).
begin;

do $pre$
begin
  if to_regclass('public.items') is null or to_regclass('public.queue_entries') is null then
    raise exception '19 needs the items and queue_entries tables (01-09)';
  end if;
  if (select count(*) from information_schema.columns
      where table_schema = 'public' and table_name = 'items'
        and column_name in ('id', 'status', 'category', 'is_free', 'created_at')) <> 5 then
    raise exception 'public.items does not have the columns id, status, category, is_free, created_at';
  end if;
end $pre$;

create index if not exists items_ready_idx on public.items (created_at desc, id desc) where status = 'available';

create or replace function public.ready_item_ids(p_limit integer default 60, p_category text default null, p_free boolean default false)
returns table (id uuid)
language sql stable security definer set search_path = '' as $$
  select i.id
    from public.items i
   where i.status = 'available'
     and (p_category is null or i.category = p_category)
     and (not coalesce(p_free, false) or i.is_free)
     and not exists (select 1 from public.queue_entries q
                      where q.item_id = i.id and q.status in ('waiting', 'offered'))
   order by i.created_at desc, i.id desc
   limit least(greatest(coalesce(p_limit, 60), 1), 120)
$$;
revoke execute on function public.ready_item_ids(integer, text, boolean) from public, anon, authenticated;
grant execute on function public.ready_item_ids(integer, text, boolean) to anon, authenticated;

create or replace function public.item_queue_lengths(p_items uuid[])
returns table (item_id uuid, queue_length integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_items is null then
    return;
  end if;
  if cardinality(p_items) > 200 then
    raise exception 'too_many_items: at most 200 items per call';
  end if;
  return query
    select u.x, (select count(*)::int from public.queue_entries q
                  where q.item_id = u.x and q.status in ('waiting', 'offered'))
      from (select distinct e as x from unnest(p_items) e where e is not null) u;
end $$;
revoke execute on function public.item_queue_lengths(uuid[]) from public, anon, authenticated;
grant execute on function public.item_queue_lengths(uuid[]) to anon, authenticated;

-- ------------------------------------------------------------------ self-check
do $check$
declare f text;
begin
  foreach f in array array['public.ready_item_ids(integer, text, boolean)', 'public.item_queue_lengths(uuid[])']
  loop
    if not (select prosecdef from pg_proc where oid = f::regprocedure)
       or (select provolatile from pg_proc where oid = f::regprocedure) <> 's'
       or (select proconfig::text from pg_proc where oid = f::regprocedure) not like '%search_path%' then
      raise exception '% must be SECURITY DEFINER, STABLE, with a fixed search_path', f;
    end if;
    if not has_function_privilege('anon', f::regprocedure, 'execute')
       or not has_function_privilege('authenticated', f::regprocedure, 'execute') then
      raise exception '% must be executable by anon and authenticated', f;
    end if;
    -- not granted to PUBLIC (grantee 0)
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                where p.oid = f::regprocedure and a.grantee = 0) then
      raise exception '% is executable by PUBLIC', f;
    end if;
  end loop;
  if (select proargnames from pg_proc where oid = 'public.ready_item_ids(integer, text, boolean)'::regprocedure)
       is distinct from array['p_limit', 'p_category', 'p_free', 'id'] then
    raise exception 'ready_item_ids must return exactly (id)';
  end if;
  if (select proargnames from pg_proc where oid = 'public.item_queue_lengths(uuid[])'::regprocedure)
       is distinct from array['p_items', 'item_id', 'queue_length'] then
    raise exception 'item_queue_lengths must return exactly (item_id, queue_length)';
  end if;
  if pg_get_functiondef('public.ready_item_ids(integer, text, boolean)'::regprocedure) not like '%''waiting'', ''offered''%'
     or pg_get_functiondef('public.ready_item_ids(integer, text, boolean)'::regprocedure) not like '%status = ''available''%' then
    raise exception 'ready_item_ids() does not contain the status rules';
  end if;
  if not exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'items_ready_idx') then
    raise exception 'items_ready_idx is missing';
  end if;
  raise notice '19: applied. ready_item_ids / item_queue_lengths are public (anon and authenticated), like item_queue_length.';
end $check$;

commit;
