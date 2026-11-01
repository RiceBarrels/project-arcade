-- NOTE (2026-11-01): this file is applied on production and is kept as it ran. 18-return-time-stands.sql changes the model
-- after it: due_at holds only the AGREED time, a new column due_proposal_at holds the pending proposal, and a new
-- proposal no longer clears the agreement. Read 18 for the rules in force; the rules and column meanings below are the 16 ones.
-- project-arcade: the return time of a loan (loans.due_at), proposed by the lender and AGREED by both people before the
-- hand-off. Run after 09 (13 is NOT required, see below), by hand in the Supabase SQL editor (project-arcade, NOT
-- huarencars). NOT executed anywhere yet. Undo: 16-loan-return-date-rollback.sql (it drops the columns, so the stored
-- times and agreements are lost). (The file keeps its first name, 16-loan-return-date.)
--
-- Product rule (decided by the user): the borrower does NOT pick a time when requesting. The lender proposes a return time
-- when approving the request; either person can then propose another one (the message thread is where they talk about
-- it); the person who did NOT make the current proposal accepts it; the hand-off needs an accepted time that is still
-- ahead; the maximum is 30 days. The item page shows the expected return time to everyone (no names) with a countdown.
-- Display only: there is NO overdue enforcement, reminder or penalty in the database.
--
-- Columns on loans (all nullable; the app contract is exactly these names and types):
--   due_at           timestamptz  the current proposal, or the agreed time. The browser sends an absolute instant, so time
--                                 zones do not matter; the database compares instants with now().
--   due_proposed_by  uuid         who made the current proposal (references profiles, ON DELETE SET NULL). Set by the
--                                 trigger, never by the client.
--   due_agreed_at    timestamptz  NULL until the OTHER person accepts; the trigger fills it with now(). Never set by the
--                                 client (a client value is replaced) and never cleared except by a new proposal.
--
-- Functions (public schema):
--   accept_return_time(p_loan uuid, p_due_at timestamptz) returns timestamptz   authenticated only, SECURITY INVOKER
--       The accepting button. p_due_at is the time the person saw on screen: if the other side changed the proposal in the
--       meantime the call fails with due_at_changed. Returns the agreement time. Calling it again on an already agreed,
--       unchanged time just returns the stored agreement time. (A plain UPDATE of due_agreed_at is validated by the same
--       trigger and also works; the function adds the race check.)
--   item_return_time(p_item uuid) returns table (due_at timestamptz, agreed boolean)   anon and authenticated
--       The item page. See "What item_return_time reveals".
--
-- Rules (one new BEFORE INSERT OR UPDATE trigger, loans_due_at; the 05/06/13 triggers are not touched and every 13 rule
-- keeps working, with or without 13 applied):
--   REQUEST    (INSERT) due_at, due_proposed_by and due_agreed_at must all be NULL: due_at_not_allowed_on_request.
--   APPROVAL   (requested -> approved) the same UPDATE must carry a due_at: missing -> due_at_required; not later than
--              now() -> due_at_too_early; later than now() + 30 days + 5 minutes -> due_at_too_far. The trigger sets
--              due_proposed_by = the lender and due_agreed_at = NULL. Only the lender can approve (the 06 trigger already
--              refuses anyone else; due_at_lender_only is the second line of defence). Applies to everyone, also to a
--              repair from the SQL editor.
--   PROPOSAL   while the loan is approved or handed_off (and the status does not change in the same UPDATE), the lender
--              or the borrower can change due_at (earlier or later than the current value), within the same bounds, never
--              to NULL (due_at_required). Every change sets due_proposed_by = the caller and clears due_agreed_at. A
--              change by anyone else: due_at_not_party. In any other state (requested, returned, damaged, declined,
--              cancelled) or together with a status change: due_at_locked.
--   ACCEPT     the person who did NOT make the current proposal sets due_agreed_at (any value; the trigger replaces it
--              with now()). Refused: your own proposal (due_at_own_proposal), no time yet (due_at_required), a time that
--              is not later than now() (due_at_too_early), a non-party (due_at_not_party), a loan that is not approved or
--              handed_off, or an accept bundled with a status change (due_at_locked). A proposal whose proposer's account
--              was deleted (due_proposed_by NULL) can be accepted by either person. Any other change of due_proposed_by
--              or due_agreed_at (setting the proposer, clearing or rewriting the agreement) -> due_at_fields_locked.
--   HAND-OFF   (approved -> handed_off) needs a due_at that is agreed (due_agreed_at not NULL) -> else due_at_not_agreed;
--              and later than now() -> else due_at_too_early. For everyone, also from the SQL editor. A time that passed
--              before the hand-off needs a new proposal and a new acceptance. The hand-off cannot carry a new time in the
--              same UPDATE (due_at_locked).
--   AFTER the hand-off a change of the time (an extension) is a proposal like any other and needs the other person's
--              acceptance; an unaccepted extension never blocks returning, reporting damage, cancelling or deleting an
--              account (those transitions never look at due_at).
--   Rows are only re-checked when due_at / due_proposed_by / due_agreed_at themselves change (and at approval / hand-off):
--   delete_my_account, cancellations and every other transition never fail because of an old time.
--   SQL editor / service role (no signed-in user): may repair rows by hand; a changed due_at without an explicit
--   due_agreed_at / due_proposed_by resets both to NULL.
--
-- Tolerance (the only slack): 5 minutes at the FAR end, so a browser clock a few minutes ahead can still pick "exactly 30
-- days"; none at the near end (a time that is not later than now() is refused). Inside one transaction now() is the
-- transaction start, which is what the tests rely on.
--
-- Visibility: loans RLS already limits SELECT and UPDATE to the borrower and the lender, anon has no table privilege at
-- all (09); the new columns inherit the table-level grants (authenticated select / insert / update, as for every other
-- column), so no policy is created or changed here. The trigger, not the grants, protects due_proposed_by and
-- due_agreed_at.
--
-- What item_return_time reveals: for ONE item id (item ids are public in the listings) it returns at most one row, the
-- single open loan of that item (status approved or handed_off; a unique index already allows only one), and only two
-- values: the return time and whether both people agreed (an old open loan without a time gives due_at NULL, agreed
-- false). It returns nothing when the item has no open loan, when the item does not exist or is hidden, or for NULL. It
-- never returns a loan id, a person, a
-- status, a message or a count, and it cannot be used to list loans: there is no way to ask "which items are out", only
-- "is this item out, until when". It does reveal to anyone (also visitors who are not signed in) that this item is
-- currently reserved or out, until the proposed or agreed time. It does not distinguish "approved, not yet handed over"
-- from "out". That is the product choice (the item page shows the expected return time); nothing else leaks.
--
-- delete_my_account (13): needs no change. The times stay on the anonymised loan (a plan, not personal data);
-- due_proposed_by becomes NULL by the foreign key when the proposer's profile is deleted (the trigger lets that automatic
-- update through), due_agreed_at stays.
--
-- Existing rows: any loan that already exists keeps all three columns NULL (nothing is backfilled). An old approved loan
-- without a time is negotiated like any other: one person proposes, the other accepts, then the hand-off. Closed rows stay
-- NULL for good.
--
-- Errors the app can show (SQLSTATE P0001, text before the first colon): due_at_not_allowed_on_request, due_at_required,
-- due_at_too_early, due_at_too_far, due_at_not_agreed, due_at_own_proposal, due_at_changed, due_at_not_party,
-- due_at_lender_only, due_at_locked, due_at_fields_locked.
begin;

do $pre$
begin
  if to_regclass('public.loans') is null then
    raise exception 'public.loans is missing; apply 01 to 09 first';
  end if;
  if to_regclass('public.profiles') is null or to_regclass('public.items') is null then
    raise exception 'public.profiles / public.items are missing; apply 01 to 09 first';
  end if;
end $pre$;

alter table public.loans add column if not exists due_at timestamptz;
alter table public.loans add column if not exists due_proposed_by uuid references public.profiles (id) on delete set null;
alter table public.loans add column if not exists due_agreed_at timestamptz;
-- the foreign key needs an index (profile deletion looks the column up; the advisor would flag it otherwise)
create index if not exists loans_due_proposed_by_idx on public.loans (due_proposed_by);
comment on column public.loans.due_at is
  'Proposed or agreed return time. Proposed by the lender when approving; either person can propose a new one; agreed when the other person accepts (due_agreed_at). Display only; no overdue enforcement.';
comment on column public.loans.due_proposed_by is
  'Who made the current proposal for due_at. Set by the loans_due_at trigger; NULL when that account was deleted.';
comment on column public.loans.due_agreed_at is
  'When the person who did not make the current proposal accepted due_at. NULL until then. Set by the loans_due_at trigger.';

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

-- ------------------------------------------------------------------ self-check
do $check$
declare without_time int;
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'loans' and column_name = 'due_at'
                   and data_type = 'timestamp with time zone' and is_nullable = 'YES') then
    raise exception 'loans.due_at is missing or is not a nullable timestamptz';
  end if;
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'loans' and column_name = 'due_agreed_at'
                   and data_type = 'timestamp with time zone' and is_nullable = 'YES') then
    raise exception 'loans.due_agreed_at is missing or is not a nullable timestamptz';
  end if;
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'loans' and column_name = 'due_proposed_by'
                   and data_type = 'uuid' and is_nullable = 'YES') then
    raise exception 'loans.due_proposed_by is missing or is not a nullable uuid';
  end if;
  if not exists (select 1 from pg_constraint
                 where conrelid = 'public.loans'::regclass and contype = 'f' and confrelid = 'public.profiles'::regclass
                   and confdeltype = 'n'
                   and conkey = array[(select attnum from pg_attribute where attrelid = 'public.loans'::regclass and attname = 'due_proposed_by')]) then
    raise exception 'loans.due_proposed_by does not reference profiles with ON DELETE SET NULL';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'loans_due_at' and tgrelid = 'public.loans'::regclass
                 and not tgisinternal and tgenabled = 'O') then
    raise exception 'loans_due_at is missing or disabled';
  end if;
  if pg_get_functiondef('public.loans_due_at()'::regprocedure) not like '%due_at_not_agreed%'
     or pg_get_functiondef('public.loans_due_at()'::regprocedure) not like '%due_at_own_proposal%' then
    raise exception 'loans_due_at() does not contain the rules';
  end if;
  if has_function_privilege('anon', 'public.loans_due_at()', 'execute')
     or has_function_privilege('authenticated', 'public.loans_due_at()', 'execute') then
    raise exception 'loans_due_at() is executable by users';
  end if;
  if has_function_privilege('anon', 'public.accept_return_time(uuid, timestamptz)', 'execute')
     or not has_function_privilege('authenticated', 'public.accept_return_time(uuid, timestamptz)', 'execute') then
    raise exception 'accept_return_time must be executable by authenticated only';
  end if;
  if (select prosecdef from pg_proc where oid = 'public.accept_return_time(uuid, timestamptz)'::regprocedure) then
    raise exception 'accept_return_time must be SECURITY INVOKER';
  end if;
  if not has_function_privilege('anon', 'public.item_return_time(uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.item_return_time(uuid)', 'execute') then
    raise exception 'item_return_time must be executable by anon and authenticated';
  end if;
  if (select proargnames from pg_proc where oid = 'public.item_return_time(uuid)'::regprocedure) is distinct from array['p_item', 'due_at', 'agreed'] then
    raise exception 'item_return_time must return exactly (due_at, agreed)';
  end if;
  -- visibility: the columns follow the table grants; strangers and visitors get nothing from the table
  if has_column_privilege('anon', 'public.loans', 'due_at', 'select,insert,update')
     or has_column_privilege('anon', 'public.loans', 'due_proposed_by', 'select,insert,update')
     or has_column_privilege('anon', 'public.loans', 'due_agreed_at', 'select,insert,update') then
    raise exception 'anon can reach the loans return-time columns';
  end if;
  if not has_column_privilege('authenticated', 'public.loans', 'due_at', 'select,insert,update')
     or not has_column_privilege('authenticated', 'public.loans', 'due_proposed_by', 'select')
     or not has_column_privilege('authenticated', 'public.loans', 'due_agreed_at', 'select') then
    raise exception 'authenticated cannot select / update the loans return-time columns (the app needs them)';
  end if;
  if not exists (select 1 from pg_class where oid = 'public.loans'::regclass and relrowsecurity) then
    raise exception 'row level security is off on loans';
  end if;
  select count(*) into without_time from public.loans where due_at is null and status in ('requested', 'approved', 'handed_off');
  raise notice '16: % open loan(s) have no return time yet; they are left as they are (see the header)', without_time;
end $check$;

commit;
