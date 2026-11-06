-- project-arcade: undo 18-return-time-stands.sql, back to the 16 model (one time column plus a flag). By hand in the Supabase
-- SQL editor (project-arcade, NOT huarencars). NOT executed. WARNING, data: the 16 model cannot hold an agreed time AND a
-- newer proposal. A pending proposal next to an agreed time is dropped (the agreed time is kept). A proposal that was never
-- agreed moves back into due_at with due_agreed_at NULL. Who proposed an agreed time is not recoverable (due_proposed_by stays
-- NULL there). The app must go back to the 16 contract (due_at = proposal or agreed time, due_agreed_at = the flag) first.
-- ORDER: if the realtime file (29) is applied, roll IT back first: its trigger loans_realtime_upd depends on loans.due_proposal_at.
-- If 27-loan-cards.sql is applied, roll IT back first: its trigger loans_cards depends on it. This file refuses to run while either trigger exists.
begin;
do $pre$
begin
  if exists (select 1 from pg_trigger where tgname = 'loans_realtime_upd' and tgrelid = 'public.loans'::regclass and not tgisinternal) then
    raise exception 'roll back the realtime file first (29-realtime-conversations-rollback.sql): its trigger loans_realtime_upd depends on loans.due_proposal_at';
  end if;
  if exists (select 1 from pg_trigger where tgname = 'loans_cards' and tgrelid = 'public.loans'::regclass and not tgisinternal) then
    raise exception 'roll back 27-loan-cards first (27-loan-cards-rollback.sql): the trigger loans_cards depends on loans.due_proposal_at';
  end if;
end $pre$;
alter table public.loans disable trigger loans_due_at;
alter table public.loans drop constraint if exists loans_due_pair;
update public.loans set due_at = due_proposal_at where due_at is null and due_proposal_at is not null;
alter table public.loans drop column if exists due_proposal_at;
alter table public.loans enable trigger loans_due_at;
comment on column public.loans.due_at is
  'Proposed or agreed return time. Proposed by the lender when approving; either person can propose a new one; agreed when the other person accepts (due_agreed_at). Display only; no overdue enforcement.';
comment on column public.loans.due_proposed_by is
  'Who made the current proposal for due_at. Set by the loans_due_at trigger; NULL when that account was deleted.';
comment on column public.loans.due_agreed_at is
  'When the person who did not make the current proposal accepted due_at. NULL until then. Set by the loans_due_at trigger.';

-- the functions as 16 created them
create or replace function public.loans_due_at() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  time_changed boolean;
  prop_touched boolean;
  agree_touched boolean;
begin
  if tg_op = 'INSERT' then
    if new.due_at is not null or new.due_proposed_by is not null or new.due_agreed_at is not null then
      raise exception 'due_at_not_allowed_on_request: the lender proposes the return time when approving the request';
    end if;
    return new;
  end if;

  -- the proposer's account was deleted: the foreign key clears the field and nothing else changes
  if new.due_proposed_by is null and old.due_proposed_by is not null
     and new.due_at is not distinct from old.due_at
     and new.due_agreed_at is not distinct from old.due_agreed_at
     and not exists (select 1 from public.profiles p where p.id = old.due_proposed_by) then
    return new;
  end if;

  time_changed := new.due_at is distinct from old.due_at;
  prop_touched := new.due_proposed_by is distinct from old.due_proposed_by;
  agree_touched := new.due_agreed_at is distinct from old.due_agreed_at;

  -- approval: the lender brings the first proposal in the same UPDATE
  if old.status = 'requested' and new.status = 'approved' and new.due_at is null then
    raise exception 'due_at_required: propose a return time when approving the request';
  end if;

  if uid is null then
    -- SQL editor / service role: may repair rows by hand; a new time without an explicit agreement resets both fields
    if time_changed then
      if not agree_touched then new.due_agreed_at := null; end if;
      if not prop_touched then new.due_proposed_by := null; end if;
    end if;
  elsif uid is distinct from old.lender_id and uid is distinct from old.borrower_id then
    if time_changed or prop_touched or agree_touched then
      raise exception 'due_at_not_party: only the lender and the borrower can change the return time';
    end if;
  elsif time_changed then
    -- a proposal (or the lender's first one at approval)
    if prop_touched or agree_touched then
      raise exception 'due_at_fields_locked: who proposed and who agreed are set by the database';
    end if;
    if old.status = 'requested' and new.status = 'approved' then
      if uid is distinct from old.lender_id then
        raise exception 'due_at_lender_only: only the lender proposes the return time when approving';
      end if;
    elsif old.status in ('approved', 'handed_off') and new.status = old.status then
      null;
    else
      raise exception 'due_at_locked: the return time is set when the lender approves, can be changed while the item is reserved or out, and is fixed once the loan is closed (and never together with a status change)';
    end if;
    if new.due_at is null then
      raise exception 'due_at_required: a loan always has a return time';
    end if;
    if new.due_at <= now() then
      raise exception 'due_at_too_early: the return time must be in the future';
    end if;
    if new.due_at > now() + interval '30 days 5 minutes' then
      raise exception 'due_at_too_far: the return time can be at most 30 days away';
    end if;
    new.due_proposed_by := uid;
    new.due_agreed_at := null;
  elsif prop_touched then
    raise exception 'due_at_fields_locked: who proposed and who agreed are set by the database';
  elsif agree_touched then
    -- accepting: only NULL -> a value, on the other person's proposal, on its own (no status change)
    if old.due_agreed_at is not null or new.due_agreed_at is null then
      raise exception 'due_at_fields_locked: an agreement cannot be changed or withdrawn; propose a new time instead';
    end if;
    if old.status not in ('approved', 'handed_off') or new.status is distinct from old.status then
      raise exception 'due_at_locked: the return time can only be accepted while the item is reserved or out, on its own';
    end if;
    if uid is not distinct from old.due_proposed_by then
      raise exception 'due_at_own_proposal: the other person has to accept your proposal';
    end if;
    if old.due_at is null then
      raise exception 'due_at_required: nobody has proposed a return time yet';
    end if;
    if old.due_at <= now() then
      raise exception 'due_at_too_early: that return time has already passed; propose a new one';
    end if;
    new.due_agreed_at := now();
  end if;

  -- hand-off: needs an agreed time that is still ahead (for everyone, also from the SQL editor)
  if new.status = 'handed_off' and old.status <> 'handed_off' then
    if new.due_at is null or new.due_agreed_at is null then
      raise exception 'due_at_not_agreed: both people have to agree on the return time before the hand-off';
    end if;
    if new.due_at <= now() then
      raise exception 'due_at_too_early: the agreed return time has passed; propose and accept a new one before the hand-off';
    end if;
  end if;
  return new;
end $$;
-- Same-event BEFORE triggers fire in name order: loans_before_insert / loans_before_update (05, 06, 13) first, then this
-- one, so the state-machine errors ("illegal loan transition") still win over the time errors.
drop trigger if exists loans_due_at on public.loans;
create trigger loans_due_at before insert or update on public.loans
  for each row execute function public.loans_due_at();
revoke execute on function public.loans_due_at() from public, anon, authenticated;

-- SECURITY INVOKER on purpose: loans RLS decides who can see and lock the row (a stranger, or an id that does not exist,
-- both get due_at_not_party), the trigger above does the validating.
create or replace function public.accept_return_time(p_loan uuid, p_due_at timestamptz) returns timestamptz
language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  cur public.loans%rowtype;
  agreed timestamptz;
begin
  if uid is null then
    raise exception 'due_at_not_party: sign in first';
  end if;
  select * into cur from public.loans where id = p_loan for update;
  if not found or (uid is distinct from cur.lender_id and uid is distinct from cur.borrower_id) then
    raise exception 'due_at_not_party: only the lender and the borrower of this loan can agree on a return time';
  end if;
  if cur.status not in ('approved', 'handed_off') then
    raise exception 'due_at_locked: the return time can only be accepted while the item is reserved or out';
  end if;
  if cur.due_at is distinct from p_due_at then
    raise exception 'due_at_changed: the return time changed while you were looking at it; check the new one';
  end if;
  if cur.due_agreed_at is not null then
    return cur.due_agreed_at;
  end if;
  update public.loans set due_agreed_at = now() where id = p_loan returning due_agreed_at into agreed;
  return agreed;
end $$;
revoke execute on function public.accept_return_time(uuid, timestamptz) from public, anon;
grant execute on function public.accept_return_time(uuid, timestamptz) to authenticated;

create or replace function public.item_return_time(p_item uuid) returns table (due_at timestamptz, agreed boolean)
language sql stable security definer set search_path = '' as $$
  select l.due_at, (l.due_agreed_at is not null)
    from public.loans l
    join public.items i on i.id = l.item_id
   where l.item_id = p_item
     and l.status in ('approved', 'handed_off')
     and i.status <> 'hidden'
   limit 1;
$$;
revoke execute on function public.item_return_time(uuid) from public;
grant execute on function public.item_return_time(uuid) to anon, authenticated;

do $check$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'loans' and column_name = 'due_proposal_at') then
    raise exception 'loans.due_proposal_at is still there';
  end if;
  if exists (select 1 from pg_constraint where conrelid = 'public.loans'::regclass and conname = 'loans_due_pair') then
    raise exception 'loans_due_pair is still there';
  end if;
  if pg_get_functiondef('public.loans_due_at()'::regprocedure) like '%due_proposal_at%'
     or pg_get_functiondef('public.accept_return_time(uuid, timestamptz)'::regprocedure) like '%due_proposal_at%'
     or pg_get_functiondef('public.item_return_time(uuid)'::regprocedure) like '%due_proposal_at%' then
    raise exception 'a function still uses due_proposal_at';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'loans_due_at' and tgrelid = 'public.loans'::regclass and not tgisinternal and tgenabled = 'O') then
    raise exception 'loans_due_at is missing or disabled';
  end if;
end $check$;
commit;
