-- project-arcade: undo 17-damage-ack-guard.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars).
-- NOT executed. Drops the trigger and its function only; no data changes. After this, a request no longer has to carry the
-- damage price it saw, and loans_before_insert again copies the item's current price (the code may still send the values;
-- they are overwritten).
begin;
do $pre$
begin
  if to_regclass('public.conversations') is not null then
    raise exception 'roll back 26-conversations first (26-conversations-rollback.sql): 26 puts a "not your row" guard into loans_ack_damage, and without that trigger loans_before_insert becomes the first BEFORE INSERT trigger and would answer strangers';
  end if;
end $pre$;
drop trigger if exists loans_ack_damage on public.loans;
drop function if exists public.loans_ack_damage();
do $check$
begin
  if exists (select 1 from pg_trigger where tgname = 'loans_ack_damage' and tgrelid = 'public.loans'::regclass) then
    raise exception 'loans_ack_damage is still there';
  end if;
  if to_regprocedure('public.loans_ack_damage()') is not null then
    raise exception 'loans_ack_damage() is still there';
  end if;
end $check$;
commit;
