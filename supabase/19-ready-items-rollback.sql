-- project-arcade: undo 19-ready-items.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed.
-- Drops the two functions and the index; no data changes. The browse page must go back to filtering in the server code
-- (item_queue_length per item) first, otherwise /browse?ready=1 fails.
begin;
drop function if exists public.ready_item_ids(integer, text, boolean);
drop function if exists public.item_queue_lengths(uuid[]);
drop index if exists public.items_ready_idx;
do $check$
begin
  if to_regprocedure('public.ready_item_ids(integer, text, boolean)') is not null
     or to_regprocedure('public.item_queue_lengths(uuid[])') is not null then
    raise exception 'a function is still there';
  end if;
  if exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'items_ready_idx') then
    raise exception 'items_ready_idx is still there';
  end if;
end $check$;
commit;
