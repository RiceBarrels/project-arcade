-- project-arcade: the damage price a borrower acknowledges must be the one on the loan. Run after 16 (needs only 05/06,
-- so any order after 09 works), by hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed anywhere
-- yet. Undo: 17-damage-ack-guard-rollback.sql.
--
-- Problem: a request sends only borrower_ack_damage_price = true. loans_before_insert (05/06/13) then copies the item's
-- CURRENT damage_price and damage_waived into the loan. If the owner changes the price while the borrower is looking at an
-- old page, the loan records a price the borrower never saw, next to an acknowledgement that says they saw it.
--
-- Fix, no new column: the request INSERT must carry the damage_price and damage_waived the borrower saw (both columns
-- already exist on loans, are NOT NULL, have no default, and loans_before_insert overwrites them today). The new BEFORE
-- INSERT trigger loans_ack_damage compares them with the item as it is right now and refuses a request that does not match.
--
--   * Signed-in callers (auth.uid() not null): damage_price or damage_waived missing (NULL), or different from the item's
--     current values, raises  damage_price_changed  (SQLSTATE P0001). The app should reload the item and ask again.
--   * The SQL editor and the service role (auth.uid() null) are exempt, like the other loans rules: they may insert a loan
--     without the values (loans_before_insert fills them in) for manual repairs.
--   * The item row is read FOR SHARE. A concurrent change of the price by the owner has to wait until this insert has
--     committed, and an insert that starts after the owner's change sees the new price. So the loan always holds the price
--     the borrower acknowledged; there is no remaining race window. (Cost: an owner's price edit can wait a few
--     milliseconds behind a request for the same item. No deadlock: the trigger takes one row lock before anything else.)
--   * An unknown item_id is let through here; loans_before_insert refuses it with "item not found".
--   * Numbers are compared as numbers (25 equals 25.00).
--   * The values cannot be edited afterwards: loans_before_update (05/13) already makes damage_price and damage_waived
--     immutable, so no update guard is needed.
--
-- Trigger order (same-event BEFORE triggers fire in name order): loans_ack_damage, loans_before_insert, loans_due_at. This
-- one has to be first, because loans_before_insert overwrites the two values. (Its name was chosen for that: a name that
-- sorts after "loans_before_insert" would see the overwritten values and never refuse anything.) The self-check verifies
-- the order.
--
-- What changes for the app: the loans INSERT of a request must include damage_price and damage_waived exactly as shown on
-- the page the borrower confirmed. This covers the queue claim too, because it goes through the same insert. After this
-- file is applied, an INSERT without them fails with damage_price_changed. The code that sends them must ship with, or
-- before, the first release that opens writes (an older client that does not send them cannot create requests).
--
-- Existing loans are not touched.
begin;

-- ------------------------------------------------------------------ pre-check
do $pre$
begin
  if to_regclass('public.loans') is null or to_regclass('public.items') is null then
    raise exception '17 needs the loans and items tables (01-09)';
  end if;
  if to_regprocedure('public.loans_before_insert()') is null then
    raise exception '17 needs loans_before_insert() (05/06)';
  end if;
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'loans' and column_name = 'damage_price'
                   and data_type = 'numeric' and is_nullable = 'NO')
     or not exists (select 1 from information_schema.columns
                    where table_schema = 'public' and table_name = 'loans' and column_name = 'damage_waived'
                      and data_type = 'boolean' and is_nullable = 'NO') then
    raise exception 'loans.damage_price / damage_waived are not the NOT NULL numeric / boolean columns this file expects';
  end if;
end $pre$;

-- ------------------------------------------------------------------ the guard
create or replace function public.loans_ack_damage() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  cur_price numeric;
  cur_waived boolean;
begin
  if auth.uid() is null then
    return new;                                   -- SQL editor / service role: manual repairs are not blocked
  end if;
  select i.damage_price, i.damage_waived into cur_price, cur_waived
    from public.items i where i.id = new.item_id for share;
  if not found then
    return new;                                   -- loans_before_insert refuses an unknown item
  end if;
  if new.damage_price is null or new.damage_waived is null
     or new.damage_price <> cur_price or new.damage_waived <> cur_waived then
    raise exception 'damage_price_changed: the damage price or the waiver on this item is not the one you were shown; look at the item again before you request it';
  end if;
  return new;
end $$;

drop trigger if exists loans_ack_damage on public.loans;
create trigger loans_ack_damage before insert on public.loans
  for each row execute function public.loans_ack_damage();
revoke execute on function public.loans_ack_damage() from public, anon, authenticated;

-- ------------------------------------------------------------------ self-check
do $check$
declare order_names text[];
begin
  if not exists (select 1 from pg_trigger where tgname = 'loans_ack_damage' and tgrelid = 'public.loans'::regclass
                 and not tgisinternal and tgenabled = 'O' and (tgtype & 2) <> 0 and (tgtype & 4) <> 0 and (tgtype & 1) <> 0) then
    raise exception 'loans_ack_damage is missing, disabled, or is not a BEFORE INSERT row trigger';
  end if;
  if pg_get_functiondef('public.loans_ack_damage()'::regprocedure) not like '%damage_price_changed%'
     or pg_get_functiondef('public.loans_ack_damage()'::regprocedure) not ilike '%for share%' then
    raise exception 'loans_ack_damage() does not contain the rule';
  end if;
  if not (select prosecdef from pg_proc where oid = 'public.loans_ack_damage()'::regprocedure)
     or (select proconfig::text from pg_proc where oid = 'public.loans_ack_damage()'::regprocedure) not like '%search_path%' then
    raise exception 'loans_ack_damage() must be SECURITY DEFINER with a fixed search_path';
  end if;
  if has_function_privilege('anon', 'public.loans_ack_damage()', 'execute')
     or has_function_privilege('authenticated', 'public.loans_ack_damage()', 'execute') then
    raise exception 'loans_ack_damage() is executable by users';
  end if;
  -- the order of the BEFORE INSERT row triggers on loans: this one first, then loans_before_insert, then loans_due_at (16)
  select array_agg(tgname::text order by tgname) into order_names
    from pg_trigger
   where tgrelid = 'public.loans'::regclass and not tgisinternal and (tgtype & 2) <> 0 and (tgtype & 4) <> 0;
  if array_position(order_names, 'loans_before_insert') is null
     or array_position(order_names, 'loans_ack_damage') >= array_position(order_names, 'loans_before_insert') then
    raise exception 'loans_ack_damage does not fire before loans_before_insert (order: %)', order_names;
  end if;
  if array_position(order_names, 'loans_due_at') is not null
     and array_position(order_names, 'loans_before_insert') >= array_position(order_names, 'loans_due_at') then
    raise exception 'loans_due_at does not fire after loans_before_insert (order: %)', order_names;
  end if;
  -- the app has to be able to send the two values
  if not has_column_privilege('authenticated', 'public.loans', 'damage_price', 'insert')
     or not has_column_privilege('authenticated', 'public.loans', 'damage_waived', 'insert') then
    raise exception 'authenticated cannot insert loans.damage_price / damage_waived (the app has to send them)';
  end if;
  if not exists (select 1 from pg_class where oid = 'public.loans'::regclass and relrowsecurity) then
    raise exception 'row level security is off on loans';
  end if;
  raise notice '17: applied. BEFORE INSERT order on loans: %', order_names;
end $check$;

commit;
