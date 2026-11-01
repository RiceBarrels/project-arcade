-- project-arcade: an AGREED return time stands until the other person accepts a new one. Run after 16 (16 is already applied
-- on production; this file changes it), by hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed
-- anywhere yet. Undo: 18-return-time-stands-rollback.sql. Ships before batch G (APPLY-ORDER.md), together with 17.
--
-- Problem (browser test finding F3): with 16, a new proposal overwrote loans.due_at and cleared due_agreed_at. After the
-- hand-off, one ignored proposal made the agreed time disappear from the loan card and the public item page ("Proposed
-- return time, not agreed yet" for the rest of the loan).
--
-- Principle: an agreed time stands until the other person accepts a new one. A pending proposal is kept and shown
-- separately, and it never removes the agreement.
--
-- Columns on loans (all nullable; the app contract is exactly these names and types):
--   due_at            timestamptz  the AGREED return time, the one in force. NULL until both people have agreed once.
--                                  Server-only: a client can no longer write it (due_at_fields_locked); the database copies
--                                  the accepted proposal into it.   (CHANGED MEANING: in 16 it also held the proposal.)
--   due_agreed_at     timestamptz  when due_at was agreed. NULL exactly when due_at is NULL (check constraint
--                                  loans_due_pair). Server-only.   (Same name; no longer cleared by a new proposal.)
--   due_proposal_at   timestamptz  NEW. The pending proposal, or NULL. This is the only time column a client writes: the
--                                  lender at approval, then either person while the item is reserved or out.
--   due_proposed_by   uuid         who made the pending proposal (references profiles, ON DELETE SET NULL). NULL when there
--                                  is no pending proposal, and when that account was deleted. Set by the trigger.
--   (loans.due_proposed_by keeps its index loans_due_proposed_by_idx from 16.)
--
-- Functions (public schema; the signatures are unchanged):
--   accept_return_time(p_loan uuid, p_due_at timestamptz) returns timestamptz   authenticated only, SECURITY INVOKER
--       The accepting button. p_due_at is the PENDING PROPOSAL the person saw on screen (due_proposal_at). If the other side
--       changed or replaced it in the meantime: due_at_changed. Returns the AGREED return time (the new due_at). (In 16 it
--       returned the agreement timestamp.) When nothing is pending and p_due_at equals the agreed due_at it just returns
--       it (a double click, or the other person was faster). Nothing pending and nothing agreed: due_at_required. A plain
--       UPDATE of due_agreed_at is validated by the same trigger and also works; the function adds the race check.
--   item_return_time(p_item uuid) returns table (due_at timestamptz, agreed boolean)   anon and authenticated
--       The agreed time (agreed = true) when there is one, otherwise the pending proposal (agreed = false), otherwise
--       (NULL, false). It does NOT say that a newer proposal is pending: that stays between the two people. Same privacy as
--       in 16 (ids of items are public, nothing else is returned; no person, loan id or status).
--
-- Rules (the one trigger loans_due_at, rewritten; order against the other loans triggers is unchanged):
--   REQUEST    (INSERT) all four columns must be NULL: due_at_not_allowed_on_request.
--   APPROVAL   (requested -> approved) the same UPDATE must carry due_proposal_at (missing -> due_at_required; not later
--              than now() -> due_at_too_early; later than now() + 30 days + 5 minutes -> due_at_too_far). The trigger sets
--              due_proposed_by = the lender. Nothing is agreed yet (due_at and due_agreed_at stay NULL). Lender only
--              (due_at_lender_only is the second line of defence; the 06 trigger already refuses anyone else).
--   PROPOSAL   while the loan is approved or handed_off (status unchanged), the lender or the borrower writes
--              due_proposal_at (never to NULL: due_at_required), within the same bounds; due_proposed_by becomes the caller.
--              The agreed due_at and due_agreed_at are NOT touched. A new proposal replaces the pending one (also your own,
--              also the other person's). Any other state (requested, returned, damaged, declined, cancelled) or together
--              with a status change: due_at_locked. Anyone else: due_at_not_party.
--   ACCEPT     the person who did NOT make the pending proposal sets due_agreed_at (any non-NULL value; the trigger replaces
--              it with now()). The database then moves the proposal into due_at, sets due_agreed_at = now() and clears
--              due_proposal_at and due_proposed_by. Refused: nothing pending (due_at_required), your own proposal
--              (due_at_own_proposal), a pending time that has passed (due_at_too_early), a non-party (due_at_not_party),
--              a loan that is not approved or handed_off, or an accept together with a status change (due_at_locked), and
--              an accept bundled with a new proposal, a NULL value, a client-written due_at / due_proposed_by
--              (due_at_fields_locked). A pending proposal whose proposer's account was deleted (due_proposed_by NULL) can be
--              accepted by the remaining person.
--   HAND-OFF   (approved -> handed_off) needs an AGREED due_at that is still later than now(): else due_at_not_agreed /
--              due_at_too_early. A pending proposal does NOT block the hand-off and stays pending afterwards (the agreed time
--              stands; the proposal can still be accepted later as an extension). Applies to everyone, also from the SQL
--              editor. The hand-off cannot carry a time change in the same UPDATE (due_at_locked).
--   PASSED TIMES  Display only, no enforcement: an agreed time that passes while the item is out just shows as overdue, and
--              the agreement keeps standing. A pending proposal whose time has passed cannot be accepted (due_at_too_early);
--              someone proposes a new one. If the agreed time passes BEFORE the hand-off, the hand-off is refused
--              (due_at_too_early) until a new time is proposed and accepted; a still-valid pending proposal can be accepted
--              first. Returning, reporting damage, cancelling and deleting an account never look at the times.
--   SQL editor / service role (no signed-in user) may repair rows by hand: changing due_at without due_agreed_at sets
--              due_agreed_at = now() (or NULL when due_at is cleared); changing due_proposal_at without due_proposed_by sets
--              due_proposed_by to NULL. The approval and hand-off rules above apply to them too.
--
-- Visibility and grants: unchanged from 16 (loans RLS limits SELECT and UPDATE to the two people; anon has no table
-- privilege; the new column inherits the table-level grants; the trigger, not the grants, protects the server-only columns).
--
-- Existing rows (migrated here, trigger switched off for the data moves, in this transaction):
--   * a row with an agreement keeps due_at and due_agreed_at; its old due_proposed_by (who proposed the agreed time) is
--     cleared, because the new column means "who made the PENDING proposal";
--   * a row with a proposal that was never agreed (due_agreed_at NULL, due_at set) moves the time to due_proposal_at and
--     due_at becomes NULL; due_proposed_by stays.
--   On the day this was written the production table held 6 loans, none open, so this changes at most history; the moves
--   are written for any state anyway. Running the file twice is harmless.
--
-- Errors the app can show (SQLSTATE P0001, text before the first colon): due_at_not_allowed_on_request, due_at_required,
-- due_at_too_early, due_at_too_far, due_at_not_agreed, due_at_own_proposal, due_at_changed, due_at_not_party,
-- due_at_lender_only, due_at_locked, due_at_fields_locked. (Same names as 16.)
begin;

-- ------------------------------------------------------------------ pre-check
do $pre$
begin
  if (select count(*) from information_schema.columns
      where table_schema = 'public' and table_name = 'loans'
        and column_name in ('due_at', 'due_proposed_by', 'due_agreed_at')) <> 3
     or not exists (select 1 from pg_trigger where tgname = 'loans_due_at' and tgrelid = 'public.loans'::regclass and not tgisinternal)
     or to_regprocedure('public.accept_return_time(uuid, timestamptz)') is null
     or to_regprocedure('public.item_return_time(uuid)') is null then
    raise exception '18 changes what 16 created; apply 16-loan-return-date.sql first';
  end if;
end $pre$;

-- ------------------------------------------------------------------ the new column and the data moves
alter table public.loans add column if not exists due_proposal_at timestamptz;

alter table public.loans disable trigger loans_due_at;
update public.loans set due_proposal_at = due_at, due_at = null
 where due_agreed_at is null and due_at is not null and due_proposal_at is null;
update public.loans set due_proposed_by = null
 where due_agreed_at is not null and due_proposal_at is null and due_proposed_by is not null;
alter table public.loans enable trigger loans_due_at;

alter table public.loans drop constraint if exists loans_due_pair;
alter table public.loans add constraint loans_due_pair check ((due_at is null) = (due_agreed_at is null));

comment on column public.loans.due_at is
  'The AGREED return time, the one in force; NULL until both people agreed once. Server-only: copied from due_proposal_at when the other person accepts. Display only; no overdue enforcement.';
comment on column public.loans.due_agreed_at is
  'When due_at was agreed. NULL exactly when due_at is NULL. Server-only (the trigger writes now()).';
comment on column public.loans.due_proposal_at is
  'The pending return time proposal, or NULL. The lender proposes it when approving; either person can replace it while the item is reserved or out. It never removes the agreed due_at. The other person accepts it (due_agreed_at update or accept_return_time).';
comment on column public.loans.due_proposed_by is
  'Who made the pending proposal in due_proposal_at. Set by the loans_due_at trigger; NULL when nothing is pending or that account was deleted.';

-- ------------------------------------------------------------------ the trigger
create or replace function public.loans_due_at() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  d_ch boolean;      -- due_at (agreed) written
  p_ch boolean;      -- due_proposal_at written
  pb_ch boolean;     -- due_proposed_by written
  a_ch boolean;      -- due_agreed_at written
  approval boolean;
  open_ctx boolean;
begin
  if tg_op = 'INSERT' then
    if new.due_at is not null or new.due_proposal_at is not null or new.due_proposed_by is not null or new.due_agreed_at is not null then
      raise exception 'due_at_not_allowed_on_request: the lender proposes the return time when approving the request';
    end if;
    return new;
  end if;

  -- the proposer's account was deleted: the foreign key clears the field and nothing else changes
  if new.due_proposed_by is null and old.due_proposed_by is not null
     and new.due_proposal_at is not distinct from old.due_proposal_at
     and new.due_at is not distinct from old.due_at
     and new.due_agreed_at is not distinct from old.due_agreed_at
     and not exists (select 1 from public.profiles p where p.id = old.due_proposed_by) then
    return new;
  end if;

  d_ch  := new.due_at is distinct from old.due_at;
  p_ch  := new.due_proposal_at is distinct from old.due_proposal_at;
  pb_ch := new.due_proposed_by is distinct from old.due_proposed_by;
  a_ch  := new.due_agreed_at is distinct from old.due_agreed_at;
  approval := old.status = 'requested' and new.status = 'approved';
  open_ctx := old.status in ('approved', 'handed_off') and new.status = old.status;

  -- approval: the lender brings the first proposal in the same UPDATE (for everyone, also from the SQL editor)
  if approval and new.due_proposal_at is null and new.due_at is null then
    raise exception 'due_at_required: propose a return time when approving the request';
  end if;

  if uid is null then
    -- SQL editor / service role: may repair rows by hand
    if d_ch and not a_ch then
      new.due_agreed_at := case when new.due_at is null then null else now() end;
    end if;
    if p_ch and not pb_ch then new.due_proposed_by := null; end if;
  elsif uid is distinct from old.lender_id and uid is distinct from old.borrower_id then
    if d_ch or p_ch or pb_ch or a_ch then
      raise exception 'due_at_not_party: only the lender and the borrower can change the return time';
    end if;
  elsif d_ch or p_ch or pb_ch or a_ch then
    -- state gate: the first proposal comes with the approval; later, only while the item is reserved or out, on its own
    if approval then
      if uid is distinct from old.lender_id then
        raise exception 'due_at_lender_only: only the lender proposes the return time when approving';
      end if;
    elsif not open_ctx then
      raise exception 'due_at_locked: a return time is proposed when the lender approves, can be proposed and accepted while the item is reserved or out, and is fixed once the loan is closed (and never together with a status change)';
    end if;
    -- server-only fields
    if d_ch or pb_ch or (a_ch and p_ch) then
      raise exception 'due_at_fields_locked: the agreed time, who proposed and who agreed are set by the database; send a proposal or an acceptance, not both';
    end if;
    if a_ch then
      -- accepting the pending proposal
      if approval then
        raise exception 'due_at_locked: the return time can only be accepted while the item is reserved or out, on its own';
      end if;
      if new.due_agreed_at is null then
        raise exception 'due_at_fields_locked: an agreement cannot be withdrawn; propose a new time instead';
      end if;
      if old.due_proposal_at is null then
        raise exception 'due_at_required: nobody has a return time proposal waiting for you';
      end if;
      if uid is not distinct from old.due_proposed_by then
        raise exception 'due_at_own_proposal: the other person has to accept your proposal';
      end if;
      if old.due_proposal_at <= now() then
        raise exception 'due_at_too_early: that return time has already passed; propose a new one';
      end if;
      new.due_at := old.due_proposal_at;
      new.due_agreed_at := now();
      new.due_proposal_at := null;
      new.due_proposed_by := null;
    else
      -- a proposal (or the lender's first one at approval)
      if new.due_proposal_at is null then
        raise exception 'due_at_required: a proposal needs a return time';
      end if;
      if new.due_proposal_at <= now() then
        raise exception 'due_at_too_early: the return time must be in the future';
      end if;
      if new.due_proposal_at > now() + interval '30 days 5 minutes' then
        raise exception 'due_at_too_far: the return time can be at most 30 days away';
      end if;
      new.due_proposed_by := uid;
    end if;
  end if;

  -- hand-off: needs an AGREED time that is still ahead (for everyone, also from the SQL editor); a pending proposal stays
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
-- (trigger loans_due_at, its name, timing and revoke from 16 stay as they are; CREATE OR REPLACE keeps them)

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
  if cur.due_proposal_at is null then
    if cur.due_at is null then
      raise exception 'due_at_required: nobody has proposed a return time yet';
    end if;
    if cur.due_at = p_due_at then
      return cur.due_at;                          -- already agreed (a double click, or the other person was faster)
    end if;
    raise exception 'due_at_changed: the return time changed while you were looking at it; check the new one';
  end if;
  if cur.due_proposal_at is distinct from p_due_at then
    raise exception 'due_at_changed: the proposal changed while you were looking at it; check the new one';
  end if;
  update public.loans set due_agreed_at = now() where id = p_loan returning due_at into agreed;
  return agreed;
end $$;
revoke execute on function public.accept_return_time(uuid, timestamptz) from public, anon;
grant execute on function public.accept_return_time(uuid, timestamptz) to authenticated;

create or replace function public.item_return_time(p_item uuid) returns table (due_at timestamptz, agreed boolean)
language sql stable security definer set search_path = '' as $$
  select coalesce(l.due_at, l.due_proposal_at), (l.due_at is not null)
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
declare bad int;
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'loans' and column_name = 'due_proposal_at'
                   and data_type = 'timestamp with time zone' and is_nullable = 'YES') then
    raise exception 'loans.due_proposal_at is missing or is not a nullable timestamptz';
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.loans'::regclass and conname = 'loans_due_pair' and contype = 'c' and convalidated) then
    raise exception 'loans_due_pair is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'loans_due_at' and tgrelid = 'public.loans'::regclass
                 and not tgisinternal and tgenabled = 'O' and (tgtype & 2) <> 0 and (tgtype & 4) <> 0 and (tgtype & 16) <> 0) then
    raise exception 'loans_due_at is missing, disabled, or is not a BEFORE INSERT OR UPDATE trigger';
  end if;
  if pg_get_functiondef('public.loans_due_at()'::regprocedure) not like '%due_proposal_at%'
     or pg_get_functiondef('public.loans_due_at()'::regprocedure) not like '%due_at_not_agreed%'
     or pg_get_functiondef('public.loans_due_at()'::regprocedure) not like '%due_at_own_proposal%' then
    raise exception 'loans_due_at() does not contain the new rules';
  end if;
  if pg_get_functiondef('public.accept_return_time(uuid, timestamptz)'::regprocedure) not like '%due_proposal_at%'
     or pg_get_functiondef('public.item_return_time(uuid)'::regprocedure) not like '%due_proposal_at%' then
    raise exception 'accept_return_time / item_return_time do not use due_proposal_at';
  end if;
  if has_function_privilege('anon', 'public.loans_due_at()', 'execute')
     or has_function_privilege('authenticated', 'public.loans_due_at()', 'execute') then
    raise exception 'loans_due_at() is executable by users';
  end if;
  if has_function_privilege('anon', 'public.accept_return_time(uuid, timestamptz)', 'execute')
     or not has_function_privilege('authenticated', 'public.accept_return_time(uuid, timestamptz)', 'execute')
     or (select prosecdef from pg_proc where oid = 'public.accept_return_time(uuid, timestamptz)'::regprocedure) then
    raise exception 'accept_return_time must be executable by authenticated only and SECURITY INVOKER';
  end if;
  if not has_function_privilege('anon', 'public.item_return_time(uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.item_return_time(uuid)', 'execute') then
    raise exception 'item_return_time must be executable by anon and authenticated';
  end if;
  if (select proargnames from pg_proc where oid = 'public.item_return_time(uuid)'::regprocedure) is distinct from array['p_item', 'due_at', 'agreed'] then
    raise exception 'item_return_time must return exactly (due_at, agreed)';
  end if;
  if has_column_privilege('anon', 'public.loans', 'due_proposal_at', 'select,insert,update')
     or not has_column_privilege('authenticated', 'public.loans', 'due_proposal_at', 'select,insert,update') then
    raise exception 'privileges on loans.due_proposal_at are wrong (anon: none; authenticated: select, insert, update)';
  end if;
  select count(*) into bad from public.loans where (due_at is null) <> (due_agreed_at is null);
  if bad > 0 then raise exception '% loan(s) have an agreed time without an agreement or the other way round', bad; end if;
  raise notice '18: applied. % loan(s) have an agreed time, % have a pending proposal.',
    (select count(*) from public.loans where due_at is not null),
    (select count(*) from public.loans where due_proposal_at is not null);
end $check$;

commit;
