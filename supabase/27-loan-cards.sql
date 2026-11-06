-- project-arcade: loan cards (messages batch, step 2 of 3). Run after 26, while the batch G code is live, by hand in the Supabase SQL
-- editor (project-arcade, NOT huarencars), at a quiet moment. NOT executed anywhere yet.
-- Undo: 27-loan-cards-rollback.sql (refuses while 28 is applied). Plan: docs/messages-plan.md, section 2.2 and the review rounds.
--
-- What it adds (nothing changes on screen for the live code; cards simply accumulate in step with the actions G already has):
--   * loan_cards: one row per card of a loan or a queue offer, ordered with the messages by seq, locked once by an outcome;
--   * loans.borrower_returned_at ("I've returned it") and loans.handed_off_by (who confirmed the hand-off);
--   * loans_before_update (13 body plus): the borrower may confirm a hand-off, the other person may undo it for 24 hours (once each),
--     the return mark, approved_at only from requested; a lender who blocked the borrower ends the loan when the borrower undoes;
--   * triggers loans_cards and queue_cards post and lock the cards in the acting member's transaction;
--   * confirm_handoff, share_meeting_place (address-update card, limit 3 in 24 h, no change = no card), accept_return_time (lock mode),
--     loans_meeting_place (an undo never re-copies the address), my_conversations, my_unread;
--   * a backfill: cards for every loan and open queue offer at the stage times stored on the loan, messages and cards numbered together.
-- The 24-hour damage rule for a hand-off only the lender confirmed is NOT here: 28 adds it with the deploy, so G's lender sees no change.
begin;

set local lock_timeout = '5s';
set local statement_timeout = '120s';

lock table public.profiles, public.items, public.queue_entries, public.conversations, public.conversation_reads in share row exclusive mode;
lock table public.loans, public.messages, public.reports in access exclusive mode;

-- ------------------------------------------------------------------ pre-check (stops with a message, applies nothing)
do $pre$
begin
  if to_regclass('public.conversations') is null or to_regprocedure('public.messages_guard()') is null
     or not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'messages' and column_name = 'seq')
     or not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'loans' and column_name = 'conversation_id') then
    raise exception '27 needs 26 (conversations, messages.seq, loans.conversation_id)';
  end if;
  if to_regclass('public.loan_cards') is not null then
    raise exception '27 stops: public.loan_cards already exists (27 is applied)';
  end if;
  if to_regprocedure('public.start_conversation(uuid, text, uuid)') is not null then
    raise exception '27 stops: 28 is applied';
  end if;
  if pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%damage_too_soon%'
     or pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%immutable loan fields changed%'
     or pg_get_functiondef('public.loans_before_update()'::regprocedure) like '%borrower_returned_at%' then
    raise exception '27 stops: loans_before_update() is not the 13 body';
  end if;
  if pg_get_functiondef('public.loans_after_change()'::regprocedure) not like '%offer_next%'
     or pg_get_functiondef('public.loans_after_change()'::regprocedure) not like '%owner relists by hand%'
     or pg_get_functiondef('public.loans_after_change()'::regprocedure) like '%old.status%' then
    raise exception '27 stops: loans_after_change() is not the 06 body';
  end if;
  if pg_get_functiondef('public.share_meeting_place(uuid)'::regprocedure) not like '%meeting_place_missing%'
     or pg_get_functiondef('public.share_meeting_place(uuid)'::regprocedure) like '%loan_cards%' then
    raise exception '27 stops: share_meeting_place() is not the 23 body';
  end if;
  if pg_get_functiondef('public.loans_conversation()'::regprocedure) not like '%request_unavailable%'
     or pg_get_functiondef('public.loans_conversation()'::regprocedure) like '%borrower_returned_at%' then
    raise exception '27 stops: loans_conversation() is not the 26 body';
  end if;
  if pg_get_functiondef('public.accept_return_time(uuid, timestamptz)'::regprocedure) not like '%for update%'
     or pg_get_functiondef('public.accept_return_time(uuid, timestamptz)'::regprocedure) like '%no key update%' then
    raise exception '27 stops: accept_return_time() is not the 18 body';
  end if;
  if pg_get_functiondef('public.prepare_account_deletion()'::regprocedure) not like '%loan_in_progress%'
     or pg_get_functiondef('public.prepare_account_deletion()'::regprocedure) like '%loan_cards%' then
    raise exception '27 stops: prepare_account_deletion() is not the 20 body';
  end if;
  if pg_get_functiondef('public.loans_meeting_place()'::regprocedure) not like '%on conflict (loan_id) do update%'
     or pg_get_functiondef('public.loans_meeting_place()'::regprocedure) like '%old.status%' then
    raise exception '27 stops: loans_meeting_place() is not the 23 body';
  end if;
  if (select array_agg(tgname::text order by tgname) from pg_trigger
       where tgrelid = 'public.loans'::regclass and not tgisinternal and (tgtype & 1) <> 0 and (tgtype & 2) = 0 and (tgtype & 16) <> 0)
     is distinct from array['loans_after_change', 'loans_meeting_place'] then
    raise exception '27 stops: the AFTER UPDATE triggers on loans are not loans_after_change, loans_meeting_place';
  end if;
  if exists (select 1 from public.conversation_reads r join public.conversations c on c.id = r.conversation_id where r.last_read_seq > c.last_seq) then
    raise exception '27 stops: a read mark is above last_seq';
  end if;
end $pre$;

-- ------------------------------------------------------------------ the table
create table public.loan_cards (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id),
  seq             bigint not null,                          -- position in the conversation, shared with messages
  changed_seq     bigint,                                   -- set when the card locks (polling and unread)
  kind            text not null check (kind in ('request', 'return_time', 'approved', 'out', 'return_check', 'queue_offer', 'address_update')),
  loan_id         uuid references public.loans (id),
  queue_entry_id  uuid,                                     -- no foreign key on purpose: the AFTER DELETE trigger must still find the card
  item_id         uuid,                                     -- no foreign key on purpose (offer_next locks items FOR UPDATE); item_title is the snapshot
  item_title      text not null check (char_length(item_title) between 1 and 120),
  from_id         uuid references public.profiles (id) on delete set null,
  due_at          timestamptz,                              -- return_time only: the proposed time, frozen
  outcome         text check (outcome in ('approved', 'declined', 'withdrawn', 'cancelled', 'picked_up', 'handed_off',
                    'agreed', 'countered', 'replaced', 'brought_back', 'returned_ok', 'damaged', 'undone', 'undone_blocked', 'not_back',
                    'claimed', 'passed', 'skipped', 'expired', 'closed', 'info')),
  outcome_by      uuid references public.profiles (id) on delete set null,
  outcome_at      timestamptz,
  created_at      timestamptz not null default clock_timestamp(),
  constraint loan_cards_target  check ((kind = 'queue_offer') = (loan_id is null) and (kind = 'queue_offer') = (queue_entry_id is not null)),
  constraint loan_cards_due     check ((kind = 'return_time') = (due_at is not null)),
  constraint loan_cards_outcome check ((outcome is null) = (outcome_at is null)),
  constraint loan_cards_info    check (kind <> 'address_update' or outcome = 'info')
);
comment on table public.loan_cards is
  'Cards of the loan flow inside a conversation. Stores no free text and never an address (the address is read live through loan_meeting_place). Written only by triggers and definer functions.';
create unique index loan_cards_one_open_stage on public.loan_cards (loan_id)
  where outcome is null and kind in ('request', 'approved', 'out', 'return_check');
create unique index loan_cards_one_open_time  on public.loan_cards (loan_id) where outcome is null and kind = 'return_time';
create unique index loan_cards_one_open_offer on public.loan_cards (queue_entry_id) where outcome is null and kind = 'queue_offer';
create index loan_cards_conv_changed_idx on public.loan_cards (conversation_id, changed_seq) where changed_seq is not null;
create index loan_cards_loan_idx  on public.loan_cards (loan_id, created_at) where loan_id is not null;
create index loan_cards_entry_idx on public.loan_cards (queue_entry_id) where queue_entry_id is not null;
create index loan_cards_from_idx  on public.loan_cards (from_id) where from_id is not null;
create index loan_cards_by_idx    on public.loan_cards (outcome_by) where outcome_by is not null;
-- (the unique (conversation_id, seq) index is created after the renumber below)

alter table public.loan_cards enable row level security;
revoke all on public.loan_cards from public, anon, authenticated;
grant select on public.loan_cards to authenticated;
create policy loan_cards_select on public.loan_cards for select to authenticated
  using (exists (select 1 from public.conversations c
                  where c.id = conversation_id and (select auth.uid()) in (c.user_lo, c.user_hi)));

-- ------------------------------------------------------------------ loans columns
alter table public.loans
  add column borrower_returned_at timestamptz,
  add column handed_off_by uuid references public.profiles (id) on delete set null;
create index loans_handed_off_by_idx on public.loans (handed_off_by) where handed_off_by is not null;
comment on column public.loans.borrower_returned_at is
  'Set by the borrower ("I''ve returned it") while the loan is handed_off; the lender clears it ("Not back yet") or closes the loan. The status does not change.';
comment on column public.loans.handed_off_by is
  'Who confirmed the hand-off (server-set). The other person may undo it for 24 hours. NULL when that account is gone.';

-- ------------------------------------------------------------------ private card helpers (definer, revoked from everyone)
create function public._card_post(p_conversation uuid, p_kind text, p_loan uuid, p_entry uuid, p_item uuid, p_title text,
                                  p_from uuid, p_due timestamptz default null, p_outcome text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  insert into public.loan_cards (conversation_id, seq, kind, loan_id, queue_entry_id, item_id, item_title, from_id, due_at, outcome, outcome_at)
  values (p_conversation, public._next_seq(p_conversation), p_kind, p_loan, p_entry, p_item, p_title,
          (select p.id from public.profiles p where p.id = p_from), p_due, p_outcome,
          case when p_outcome is null then null else clock_timestamp() end)
  returning id into v;
  return v;
end $$;

-- Locks the open cards of a loan (of the given kinds) with one outcome. Never raises on a card that is already locked.
create function public._card_lock(p_loan uuid, p_kinds text[], p_outcome text, p_by uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.loan_cards k
     set outcome = p_outcome,
         outcome_by = (select p.id from public.profiles p where p.id = p_by),
         outcome_at = clock_timestamp(),
         changed_seq = public._next_seq(k.conversation_id)
   where k.loan_id = p_loan and k.kind = any (p_kinds) and k.outcome is null;
end $$;

create function public._card_lock_entry(p_entry uuid, p_outcome text, p_by uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.loan_cards k
     set outcome = p_outcome,
         outcome_by = (select p.id from public.profiles p where p.id = p_by),
         outcome_at = clock_timestamp(),
         changed_seq = public._next_seq(k.conversation_id)
   where k.queue_entry_id = p_entry and k.kind = 'queue_offer' and k.outcome is null;
end $$;

-- A stage card replaces the previous open stage card of the loan (normally already locked with its real outcome by then).
create function public._card_stage(p_loan public.loans, p_kind text, p_from uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._card_lock(p_loan.id, array['request', 'approved', 'out', 'return_check'], 'closed', null);
  perform public._card_post(p_loan.conversation_id, p_kind, p_loan.id, null, p_loan.item_id, p_loan.item_title, p_from);
end $$;

revoke execute on function public._card_post(uuid, text, uuid, uuid, uuid, text, uuid, timestamptz, text),
  public._card_lock(uuid, text[], text, uuid), public._card_lock_entry(uuid, text, uuid), public._card_stage(public.loans, text, uuid)
  from public, anon, authenticated;

-- ------------------------------------------------------------------ loans_conversation: a new loan never carries the new columns (D35)
create or replace function public.loans_conversation() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_blocked boolean;
begin
  if tg_op = 'INSERT' then
    new.borrower_returned_at := null;
    new.handed_off_by := null;
    if auth.uid() is not null and new.borrower_id is distinct from auth.uid() then
      return new;                                   -- RLS refuses somebody else's row; no error of ours (D15)
    end if;
    perform public._pair_lock(new.borrower_id, new.lender_id, false);
    select public._blocked(new.borrower_id, new.lender_id) into v_blocked;
    if v_blocked then
      raise exception 'request_unavailable: this request cannot be sent';
    end if;
    new.conversation_id := public._conversation_for(new.borrower_id, new.lender_id, 'request', new.borrower_id);
    return new;
  end if;
  -- UPDATE
  if new.conversation_id is distinct from old.conversation_id and auth.uid() is not null then
    raise exception 'immutable loan fields changed';
  end if;
  if old.status = 'requested' and new.status = 'approved' then
    perform public._pair_lock(new.borrower_id, new.lender_id, false);
    select public._blocked(new.borrower_id, new.lender_id) into v_blocked;
    if v_blocked then
      raise exception 'request_unavailable: this request cannot be approved';
    end if;
  end if;
  -- backstop: an accepted loan cannot be handed over while the lender has blocked the borrower (block_member cancels such loans)
  if old.status = 'approved' and new.status = 'handed_off' then
    perform public._pair_lock(new.borrower_id, new.lender_id, false);
    select exists (select 1 from public.blocks b where b.blocker_id = new.lender_id and b.blocked_id = new.borrower_id) into v_blocked;
    if v_blocked then
      raise exception 'request_unavailable: this loan cannot be handed over';
    end if;
  end if;
  return new;
end $$;

-- ------------------------------------------------------------------ loans_before_update
-- The 13 body (13:79-156) with exactly these changes:
--   1. handed_off_by is server-set; the only change a signed-in user's UPDATE may carry is the database clearing it when that account
--      is gone (the foreign key's SET NULL), like the party links above it.
--   2. the borrower may also move approved -> handed_off ("I've got it").
--   3. undo: handed_off -> approved by the person who did NOT confirm the hand-off, within 24 hours, before the return mark was ever set
--      (also not after "Not back yet"), once per person and loan; else handoff_undo_closed. The hand-off columns are cleared after the
--      13 lines that keep them. If the lender has blocked the borrower, either person's undo ends the loan as cancelled instead and
--      the hand-off columns stay (the record is kept for a report).
--   4. approved_at is set only on requested -> approved (13 set it on every move into approved).
--   5. a borrower who undid a hand-off cannot cancel the loan afterwards (account deletion still can).
--   6. handed_off_by := the caller on approved -> handed_off.
--   7. borrower_returned_at: see the end.
create or replace function public.loans_before_update() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  item_status public.item_status;
  v_undo_hours constant int := 24;
  v_undo boolean := false;
  v_blocked_undo boolean := false;
  v_ctx text;
begin
  if (new.item_id is distinct from old.item_id
        and not (new.item_id is null and not exists (select 1 from public.items p where p.id = old.item_id)))
     or (new.borrower_id is distinct from old.borrower_id
        and not (new.borrower_id is null and not exists (select 1 from public.profiles p where p.id = old.borrower_id)))
     or (new.lender_id is distinct from old.lender_id
        and not (new.lender_id is null and not exists (select 1 from public.profiles p where p.id = old.lender_id)))
     or new.damage_price is distinct from old.damage_price
     or new.damage_waived <> old.damage_waived
     or new.borrower_ack_damage_price <> old.borrower_ack_damage_price
     or new.borrower_ack_at <> old.borrower_ack_at
     or new.requested_at <> old.requested_at
     or new.item_title <> old.item_title
     or (uid is not null and new.handed_off_by is distinct from old.handed_off_by
        and not (new.handed_off_by is null and not exists (select 1 from public.profiles p where p.id = old.handed_off_by))) then
    raise exception 'immutable loan fields changed';
  end if;

  -- these three are set below, on the matching status change, and nowhere else
  new.approved_at   := old.approved_at;
  new.handed_off_at := old.handed_off_at;
  new.closed_at     := old.closed_at;

  if new.status <> old.status then
    if uid = old.lender_id and (old.status, new.status) in (
         ('requested','approved'), ('requested','declined'),
         ('approved','handed_off'), ('approved','cancelled'),
         ('handed_off','returned'), ('handed_off','damaged')) then
      null;
    elsif uid = old.borrower_id and old.status in ('requested','approved') and new.status = 'cancelled' then
      -- a borrower who undid a hand-off leaves the cancelling to the lender (delete_my_account closes the loan as the leaver in the same transaction as the deletion and is exempt; prepare_account_deletion leaves such a loan alone)
      if old.status = 'approved'
         and exists (select 1 from public.loan_cards k where k.loan_id = old.id and k.kind = 'out'
                      and k.outcome in ('undone', 'undone_blocked') and k.outcome_by = uid) then
        get diagnostics v_ctx = pg_context;
        if v_ctx not like '%PL/pgSQL function public.delete_my_account()%' then       -- only the function that deletes the account in the same transaction
          raise exception 'borrower_cancel_closed: after you undid the hand-off, only the lender can cancel this loan';
        end if;
      end if;
    elsif uid = old.borrower_id and (old.status, new.status) = ('approved', 'handed_off') then
      null;
    elsif (old.status, new.status) = ('handed_off', 'approved') and uid in (old.lender_id, old.borrower_id) then
      v_undo := true;
    elsif uid = old.borrower_id and (old.status, new.status) = ('handed_off', 'cancelled') then
      v_undo := true;
    else
      raise exception 'illegal loan transition % -> % for this user', old.status, new.status;
    end if;

    if v_undo then
      if uid is not distinct from old.handed_off_by
         or old.handed_off_at is null or old.handed_off_at <= now() - make_interval(hours => v_undo_hours)
         or old.borrower_returned_at is not null
         or exists (select 1 from public.loan_cards k where k.loan_id = old.id and k.kind = 'return_check')
         or exists (select 1 from public.loan_cards k where k.loan_id = old.id and k.kind = 'out'
                     and k.outcome in ('undone', 'undone_blocked') and k.outcome_by = uid) then
        raise exception 'handoff_undo_closed: this hand-off can no longer be undone';
      end if;
      v_blocked_undo := exists (select 1 from public.blocks b where b.blocker_id = old.lender_id and b.blocked_id = old.borrower_id);
      if new.status = 'cancelled' and not v_blocked_undo then
        raise exception 'illegal loan transition % -> % for this user', old.status, new.status;
      end if;
      if v_blocked_undo then new.status := 'cancelled'; end if;     -- the lender blocked the borrower: an undo by either person ends the loan (an approved loan under a block would keep the address visible)
    end if;

    if old.status = 'requested' and new.status = 'approved' then
      select status into item_status from public.items where id = old.item_id;
      if item_status is distinct from 'available' then
        raise exception 'item_not_available: the item is hidden or already lent out';
      end if;
    end if;

    if new.status = 'damaged' then
      if char_length(btrim(coalesce(new.damage_note, ''))) < 10 then
        raise exception 'damage_note_required: describe the damage in at least 10 characters';
      end if;
      if old.handed_off_at is null or old.handed_off_at > now() - interval '1 hour' then
        raise exception 'damage_too_soon: a damage report is possible one hour after hand-off';
      end if;
    end if;

    if old.status = 'requested' and new.status = 'approved' then new.approved_at := now(); end if;
    if new.status = 'handed_off' then
      new.handed_off_at := now();
      new.handed_off_by := uid;
    end if;
    if new.status in ('returned','damaged','declined','cancelled') then new.closed_at := now(); end if;
    if v_undo and not v_blocked_undo then
      new.handed_off_at := null;       -- after the lines above that keep the old value
      new.handed_off_by := null;
    end if;
  end if;

  if uid is not null then
    -- the request note is fixed once sent (the borrower may only clear it, as account deletion does)
    if new.message is distinct from old.message and not (new.message is null and uid = old.borrower_id) then
      raise exception 'loan_message_fixed: the request note cannot be changed after it was sent';
    end if;
    -- only the lender writes the damage note, and only while the item is out
    if new.damage_note is distinct from old.damage_note then
      if uid is distinct from old.lender_id then
        raise exception 'only the lender can set damage_note';
      end if;
      if old.status <> 'handed_off' then
        raise exception 'damage_note_locked: the damage note can only be written while the item is out';
      end if;
    end if;
    -- the return mark: the borrower sets it (once, the time is the server's), the lender clears it; status unchanged, item out
    if new.borrower_returned_at is distinct from old.borrower_returned_at then
      if new.status <> old.status or old.status <> 'handed_off' then
        raise exception 'return_mark_locked: the return mark can only change while the item is out';
      elsif old.borrower_returned_at is null and new.borrower_returned_at is not null and uid = old.borrower_id then
        new.borrower_returned_at := now();
      elsif new.borrower_returned_at is null and old.borrower_returned_at is not null and uid = old.lender_id then
        null;
      else
        raise exception 'return_mark_locked: only the borrower can set the return mark and only the lender can clear it';
      end if;
    end if;
  end if;

  new.updated_at := now();
  return new;
end $$;

-- loans_after_change: the 06 body with one added branch. A hand-off that ends as cancelled (only the blocked undo does that: the lender
-- blocked the borrower and one of them undid the hand-off) leaves the item with nobody who has it back, so the item is hidden and is NOT
-- offered to the next person in the queue; the lender relists it by hand, like after damage. Everything else is the 06 text.
create or replace function public.loans_after_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status in ('approved', 'handed_off') then
    update public.items set status = 'on_loan' where id = new.item_id and status = 'available';
    update public.queue_entries set status = 'fulfilled'
      where item_id = new.item_id and user_id = new.borrower_id and status in ('waiting', 'offered');
  elsif new.status = 'returned' then
    update public.items set status = 'available' where id = new.item_id and status = 'on_loan';   -- items_after_status offers it onward
  elsif new.status = 'damaged' then
    update public.items set status = 'hidden' where id = new.item_id and status = 'on_loan';      -- owner relists by hand
  elsif new.status = 'cancelled' and old.status = 'handed_off' then
    update public.items set status = 'hidden' where id = new.item_id and status = 'on_loan';      -- (27) the item is not back with its owner: hidden, no offer to the next person
    update public.queue_entries set status = 'cancelled'
      where item_id = new.item_id and user_id = new.borrower_id and status in ('waiting', 'offered');
  elsif new.status in ('declined', 'cancelled') then
    update public.items set status = 'available' where id = new.item_id and status = 'on_loan';
    update public.queue_entries set status = 'cancelled'
      where item_id = new.item_id and user_id = new.borrower_id and status in ('waiting', 'offered');
    perform public.offer_next(new.item_id);
  end if;
  return new;
end $$;

-- accept_return_time: the 18 body, word for word, with the row lock lowered (FOR UPDATE would clash with the foreign-key check of a message insert)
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
  select * into cur from public.loans where id = p_loan for no key update;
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

-- prepare_account_deletion: the 20 body, with the one change described inside
create or replace function public.prepare_account_deletion() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;

  -- same rule as delete_my_account: an item that is out blocks the lender always, and the borrower for 30 days after the hand-off
  if exists (select 1 from public.loans
             where status = 'handed_off'
               and (lender_id = uid
                    or (borrower_id = uid and (handed_off_at is null or handed_off_at > now() - interval '30 days')))) then
    raise exception 'loan_in_progress: finish the handover/return of items currently out before deleting the account';
  end if;

  -- hide what can be hidden now: offer_next ignores hidden items, so closing a request below cannot start a new offer on them
  update public.items i set status = 'hidden'
   where i.owner_id = uid and i.status <> 'hidden'
     and not exists (select 1 from public.loans l where l.item_id = i.id and l.status in ('approved', 'handed_off'));

  -- same closing as delete_my_account (lender declines a request, everything else is cancelled)
  -- (27) a loan whose hand-off the caller undid as the borrower is left for delete_my_account: only the lender may cancel it, and
  -- this function does not delete the account, so closing it here would let the borrower cancel it after all
  update public.loans l
     set status = case when l.lender_id = uid and l.status = 'requested'
                       then 'declined'::public.loan_status else 'cancelled'::public.loan_status end
   where l.status in ('requested', 'approved') and (l.borrower_id = uid or l.lender_id = uid)
     and not (l.borrower_id = uid and exists (select 1 from public.loan_cards k
                                               where k.loan_id = l.id and k.kind = 'out'
                                                 and k.outcome in ('undone', 'undone_blocked') and k.outcome_by = uid));

  -- the rest (items that had an approved loan are available again for a moment): nothing of the caller is public any more
  update public.items set status = 'hidden' where owner_id = uid and status <> 'hidden';

  -- end the offers still open on the caller's listings (see the header)
  update public.queue_entries set status = 'expired'
   where status = 'offered' and item_id in (select id from public.items where owner_id = uid);
end $$;

-- loans_meeting_place: the snapshot is copied only when the lender approves. An undo (handed_off -> approved) keeps the existing one (review F2).
create or replace function public.loans_meeting_place() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'approved' and old.status = 'requested' then
    insert into public.loan_meeting_places as m (loan_id, address)
      select new.id, l.address from public.item_locations l where l.item_id = new.item_id
      on conflict (loan_id) do update set address = excluded.address, shared_at = now();
  elsif new.status in ('returned', 'damaged', 'declined', 'cancelled') then
    delete from public.loan_meeting_places m where m.loan_id = new.id;
  end if;
  return null;
end $$;

-- ------------------------------------------------------------------ the card triggers
create function public.loans_cards() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := public._actor();
  v_proposals constant int := 5;
  v_proposer uuid;
begin
  if tg_op = 'INSERT' then
    -- a claimed queue offer is answered by this request
    perform public._card_lock_entry(q.id, 'claimed', v_actor)
       from public.queue_entries q
      where q.item_id = new.item_id and q.user_id = new.borrower_id and q.status = 'offered';
    perform public._card_stage(new, 'request', new.borrower_id);
    return null;
  end if;

  if new.status is distinct from old.status then
    if old.status = 'requested' and new.status = 'approved' then
      perform public._card_lock(new.id, array['request'], 'approved', v_actor);
      if new.due_proposal_at is not null then
        perform public._card_post(new.conversation_id, 'return_time', new.id, null, new.item_id, new.item_title,
                                  coalesce(new.due_proposed_by, new.lender_id), new.due_proposal_at);
      end if;
      perform public._card_stage(new, 'approved', coalesce(v_actor, new.lender_id));
    elsif old.status = 'requested' and new.status = 'declined' then
      perform public._card_lock(new.id, array['request'], 'declined', v_actor);
    elsif old.status = 'requested' and new.status = 'cancelled' then
      perform public._card_lock(new.id, array['request'], case when v_actor is not distinct from new.borrower_id then 'withdrawn' else 'closed' end, v_actor);
    elsif old.status = 'approved' and new.status = 'cancelled' then
      perform public._card_lock(new.id, array['approved'], 'cancelled', v_actor);
    elsif old.status = 'approved' and new.status = 'handed_off' then
      perform public._card_lock(new.id, array['approved'],
                                case when v_actor is not distinct from new.borrower_id then 'picked_up' else 'handed_off' end, v_actor);
      perform public._card_stage(new, 'out', coalesce(v_actor, new.lender_id));
    elsif old.status = 'handed_off' and new.status = 'approved' then
      perform public._card_lock(new.id, array['out'], 'undone', v_actor);
      perform public._card_stage(new, 'approved', coalesce(v_actor, new.lender_id));
    elsif old.status = 'handed_off' and new.status = 'cancelled' then
      -- an undo under a block by the lender: the loan ends, the hand-off record stays
      perform public._card_lock(new.id, array['out'], case when v_actor is not null and v_actor in (new.borrower_id, new.lender_id) then 'undone_blocked' else 'closed' end, v_actor);
    elsif old.status = 'handed_off' and new.status in ('returned', 'damaged') then
      perform public._card_lock(new.id, array['out', 'return_check'], case when new.status = 'returned' then 'returned_ok' else 'damaged' end, v_actor);
    end if;
    if new.status in ('returned', 'damaged', 'declined', 'cancelled') then
      perform public._card_lock(new.id, array['return_time'], 'closed', null);
      perform public._card_lock(new.id, array['request', 'approved', 'out', 'return_check'], 'closed', null);   -- safety net
    end if;
    return null;
  end if;

  -- same status: a new proposal, an acceptance, the return mark
  if new.due_proposal_at is not null and new.due_proposal_at is distinct from old.due_proposal_at then
    v_proposer := new.due_proposed_by;
    if v_proposer is not null and (select count(*) from public.loan_cards k
          where k.loan_id = new.id and k.kind = 'return_time' and k.from_id = v_proposer
            and k.created_at > now() - interval '24 hours') >= v_proposals then
      raise exception 'due_at_too_many_proposals: you proposed too many return times for this loan today';
    end if;
    perform public._card_lock(new.id, array['return_time'],
                              case when old.due_proposed_by is not distinct from v_proposer then 'replaced' else 'countered' end, v_actor);
    perform public._card_post(new.conversation_id, 'return_time', new.id, null, new.item_id, new.item_title, v_proposer, new.due_proposal_at);
  elsif new.due_agreed_at is distinct from old.due_agreed_at or (old.due_proposal_at is not null and new.due_proposal_at is null) then
    perform public._card_lock(new.id, array['return_time'], 'agreed', v_actor);      -- an acceptance (the second test also covers two acceptances inside one transaction)
  end if;
  if new.borrower_returned_at is distinct from old.borrower_returned_at then
    if new.borrower_returned_at is not null then
      perform public._card_lock(new.id, array['out'], 'brought_back', v_actor);
      perform public._card_stage(new, 'return_check', new.borrower_id);
    else
      perform public._card_lock(new.id, array['return_check'], 'not_back', v_actor);
      perform public._card_stage(new, 'out', coalesce(v_actor, new.lender_id));
    end if;
  end if;
  return null;
end $$;
create trigger loans_cards after insert or update of status, due_proposal_at, due_agreed_at, borrower_returned_at on public.loans
  for each row execute function public.loans_cards();

create function public.queue_cards() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := public._actor();
  v_owner uuid; v_title text; v_item_status public.item_status; v_conv uuid;
begin
  if tg_op = 'DELETE' then
    if old.status = 'offered' then
      perform public._card_lock_entry(old.id, 'closed', null);       -- never an actor: the leaver's id must not be written during a cascade (D36)
    end if;
    return null;
  end if;
  if new.status is not distinct from old.status then return null; end if;
  select i.owner_id, i.title, i.status into v_owner, v_title, v_item_status from public.items i where i.id = new.item_id;
  if new.status = 'offered' then
    if v_owner is null then return null; end if;
    v_conv := public._conversation_for(v_owner, new.user_id, 'queue_offer', null);
    perform public._card_post(v_conv, 'queue_offer', null, new.id, new.item_id, v_title, v_owner);
  elsif old.status = 'offered' then
    if new.status = 'cancelled' then
      perform public._card_lock_entry(new.id,
        case when v_actor is not distinct from new.user_id then (case when old.offered_at <= now() - interval '48 hours' then 'expired' else 'passed' end)
             when v_actor is not distinct from v_owner then 'skipped'
             else 'closed' end, v_actor);
    elsif new.status = 'expired' then
      perform public._card_lock_entry(new.id,
        case when v_item_status is not distinct from 'hidden' then 'closed'
             when v_actor is not distinct from v_owner then 'skipped'
             else 'expired' end, v_actor);
    elsif new.status = 'fulfilled' then
      perform public._card_lock_entry(new.id, 'claimed', v_actor);
    end if;
  end if;
  return null;
end $$;
create trigger queue_cards after update of status or delete on public.queue_entries
  for each row execute function public.queue_cards();

revoke execute on function public.loans_cards(), public.queue_cards(), public.loans_before_update(), public.loans_conversation(),
  public.loans_meeting_place() from public, anon, authenticated;

-- ------------------------------------------------------------------ confirm_handoff (invoker: loans RLS and every guard run with the caller's uid)
create function public.confirm_handoff(p_loan uuid, p_due_at timestamptz) returns timestamptz
language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  cur public.loans%rowtype;
  v_due timestamptz;
begin
  if uid is null then raise exception 'handoff_not_open: sign in first'; end if;
  select * into cur from public.loans where id = p_loan for no key update;
  if not found or cur.borrower_id is distinct from uid or cur.status <> 'approved' then
    raise exception 'handoff_not_open: this loan is not waiting for you to confirm the hand-off';
  end if;
  if p_due_at is not null and cur.due_at is not distinct from p_due_at then
    null;                                                    -- the agreed time is the one the borrower was shown (a newer pending proposal stays pending)
  elsif p_due_at is not null and cur.due_proposal_at is not distinct from p_due_at then
    if cur.due_proposed_by is not distinct from uid then
      raise exception 'due_at_not_agreed: the lender has to accept your return time first';
    end if;
    perform public.accept_return_time(p_loan, p_due_at);     -- 18's race check; the hand-off below is a second statement because 18 refuses both in one
  else
    raise exception 'due_at_changed: the return time changed while you were looking at it; check the new one';
  end if;
  update public.loans set status = 'handed_off' where id = p_loan returning due_at into v_due;     -- loans_due_at refuses a passed or missing agreed time
  return v_due;
end $$;
revoke execute on function public.confirm_handoff(uuid, timestamptz) from public, anon;
grant execute on function public.confirm_handoff(uuid, timestamptz) to authenticated;

-- ------------------------------------------------------------------ share_meeting_place: the 23 body plus the address-update card
-- An unchanged address writes nothing and posts nothing. A changed (or first) address: 3 cards per loan in 24 hours at most
-- (meeting_share_limit, raised before anything is written), then one card from the lender with no address in it.
create or replace function public.share_meeting_place(p_loan uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  uid uuid := auth.uid();
  v_status text;
  v_item uuid;
  v_title text;
  v_conv uuid;
  v_addr text;
  v_cur text;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  select l.status::text, l.item_id, l.item_title, l.conversation_id into v_status, v_item, v_title, v_conv
    from public.loans l where l.id = p_loan and l.lender_id = uid for no key update;   -- a concurrent close waits and then deletes the snapshot this call writes; no key update lets message inserts (key share) through
  if not found then raise exception 'meeting_not_lender: only the lender can share the meeting place'; end if;
  if v_status not in ('approved', 'handed_off') then
    raise exception 'meeting_not_open: the meeting place is shared while the loan is approved or out';
  end if;
  select il.address into v_addr from public.item_locations il where il.item_id = v_item;
  if v_addr is null then raise exception 'meeting_place_missing: set a meeting place on the listing first'; end if;
  select m.address into v_cur from public.loan_meeting_places m where m.loan_id = p_loan;
  if v_cur is not distinct from v_addr then return; end if;
  if (select count(*) from public.loan_cards k
       where k.loan_id = p_loan and k.kind = 'address_update' and k.created_at > now() - interval '24 hours') >= 3 then
    raise exception 'meeting_share_limit: you shared a new address for this loan too often today';
  end if;
  insert into public.loan_meeting_places as m (loan_id, address) values (p_loan, v_addr)
    on conflict (loan_id) do update set address = excluded.address, shared_at = now();
  perform public._card_post(v_conv, 'address_update', p_loan, null, v_item, v_title, uid, null, 'info');
end $$;

-- ------------------------------------------------------------------ my_unread and my_conversations (invoker: RLS limits both to the caller)
-- Unread (O5 A), counted by seq against the caller's read mark (no row = 0): the other person's texts (a deleted sender counts), the
-- other person's cards except address updates, and the other person's final answers that post nothing new. A card counts once.
-- needs_you mirrors lib/cards.ts: an open request (lender); an open approved card when the borrower can say "I've got it" or the lender
-- faces a loan with no usable return time; an open return_time from the other person that has not passed; an open return_check
-- (lender); an open queue offer (the waiter inside 48 hours, the owner after them).
create function public.my_unread() returns table (conversation_id uuid, unread integer, needs_you boolean)
language sql stable security invoker set search_path = '' as $$
  with me as (select auth.uid() as uid),
  conv as (
    select c.id as cid, coalesce(r.last_read_seq, 0) as rd
      from public.conversations c
      left join public.conversation_reads r on r.conversation_id = c.id and r.user_id = (select uid from me)
     where (select uid from me) in (c.user_lo, c.user_hi)
  ),
  calc as (
    select cv.cid,
      ( (select count(*) from public.messages m
          where m.conversation_id = cv.cid and m.seq > cv.rd and m.sender_id is distinct from (select uid from me))
      + (select count(*) from public.loan_cards k
          where k.conversation_id = cv.cid
            and ((k.kind <> 'address_update' and k.from_id is distinct from (select uid from me) and k.seq > cv.rd)
              or (k.changed_seq > cv.rd and k.outcome_by is distinct from (select uid from me)
                  and k.outcome in ('declined', 'withdrawn', 'cancelled', 'agreed', 'returned_ok', 'damaged', 'passed', 'skipped', 'undone_blocked'))))
      )::int as n,
      exists (select 1 from public.loan_cards k
                left join public.loans l on l.id = k.loan_id
                left join public.queue_entries q on q.id = k.queue_entry_id
               where k.conversation_id = cv.cid and k.outcome is null
                 and ((k.kind = 'request' and l.lender_id = (select uid from me))
                   or (k.kind = 'approved'
                       and ((l.borrower_id = (select uid from me)
                             and (l.due_at > now() or (l.due_proposal_at > now() and l.due_proposed_by = l.lender_id)))
                         or (l.lender_id = (select uid from me)
                             and not coalesce(l.due_at > now(), false) and not coalesce(l.due_proposal_at > now(), false))))
                   or (k.kind = 'return_time' and k.from_id is distinct from (select uid from me) and k.due_at > now())
                   or (k.kind = 'return_check' and l.lender_id = (select uid from me))
                   or (k.kind = 'queue_offer'
                       and ((q.user_id = (select uid from me) and q.offered_at > now() - interval '48 hours')
                         or (k.from_id = (select uid from me) and q.offered_at <= now() - interval '48 hours'))))
      ) as ny
      from conv cv
  )
  select calc.cid, calc.n, calc.ny from calc where calc.n > 0 or calc.ny
$$;

-- The caller's chats, newest first, keyset-paged. Only chats with at least one message or card are listed (a chat opened by a queue
-- join with nothing in it yet is not). No avatar column (D20).
create function public.my_conversations(p_limit integer default 50, p_before_at timestamptz default null, p_before_id uuid default null)
returns table (conversation_id uuid, other_id uuid, other_name text, last_activity_at timestamptz, last_seq bigint, last_type text, last_sender_id uuid,
               last_preview text, last_card_kind text, last_card_outcome text, last_item_title text, unread integer, needs_you boolean,
               i_blocked boolean)
language sql stable security invoker set search_path = '' as $$
  with me as (select auth.uid() as uid),
  page as (
    select c.id, c.last_activity_at, c.last_seq,
           case when c.user_lo = (select uid from me) then c.user_hi else c.user_lo end as other
      from public.conversations c
     where (select uid from me) in (c.user_lo, c.user_hi)
       and (p_before_at is null or (c.last_activity_at, c.id) < (p_before_at, coalesce(p_before_id, 'ffffffff-ffff-ffff-ffff-ffffffffffff'::uuid)))
       and (exists (select 1 from public.messages m where m.conversation_id = c.id)
            or exists (select 1 from public.loan_cards k where k.conversation_id = c.id))
     order by c.last_activity_at desc, c.id desc
     limit least(greatest(coalesce(p_limit, 50), 1), 100)
  ),
  u as (select * from public.my_unread())
  select pg.id, pg.other, p.display_name, pg.last_activity_at, pg.last_seq,
         case when lm.seq is not null and (lk.seq is null or lm.seq > lk.seq) then 'text' else 'card' end,
         case when lm.seq is not null and (lk.seq is null or lm.seq > lk.seq) then lm.sender_id else lk.from_id end,
         case when lm.seq is not null and (lk.seq is null or lm.seq > lk.seq) then left(lm.body, 140) else null end,
         case when lm.seq is not null and (lk.seq is null or lm.seq > lk.seq) then null else lk.kind end,
         case when lm.seq is not null and (lk.seq is null or lm.seq > lk.seq) then null else lk.outcome end,
         case when lm.seq is not null and (lk.seq is null or lm.seq > lk.seq) then null else lk.item_title end,
         coalesce(u.unread, 0), coalesce(u.needs_you, false),
         exists (select 1 from public.blocks b where b.blocker_id = (select uid from me) and b.blocked_id = pg.other)
    from page pg
    left join public.profiles p on p.id = pg.other
    left join lateral (select m.seq, m.sender_id, m.body from public.messages m
                        where m.conversation_id = pg.id order by m.seq desc limit 1) lm on true
    left join lateral (select k.seq, k.from_id, k.kind, k.outcome, k.item_title from public.loan_cards k
                        where k.conversation_id = pg.id order by k.seq desc limit 1) lk on true
    left join u on u.conversation_id = pg.id
   order by pg.last_activity_at desc, pg.id desc
$$;

revoke execute on function public.my_unread(), public.my_conversations(integer, timestamptz, uuid) from public, anon;
grant execute on function public.my_unread(), public.my_conversations(integer, timestamptz, uuid) to authenticated;

-- ------------------------------------------------------------------ backfill (the card triggers do not exist for these statements: they are created above
-- but every statement below runs as the SQL editor with the loan triggers that would interfere switched off)
alter table public.loans disable trigger loans_before_update;
alter table public.loans disable trigger loans_due_at;
alter table public.loans disable trigger loans_cards;
alter table public.queue_entries disable trigger queue_cards;

-- who confirmed the hand-off: before 27 only the lender could
update public.loans set handed_off_by = lender_id where handed_off_at is not null and handed_off_by is null and lender_id is not null;

-- request cards
insert into public.loan_cards (conversation_id, seq, kind, loan_id, item_id, item_title, from_id, outcome, outcome_by, outcome_at, created_at)
select l.conversation_id, 0, 'request', l.id, l.item_id, l.item_title, l.borrower_id,
       case when l.approved_at is not null then 'approved'
            when l.status = 'declined' then 'declined'
            when l.status = 'cancelled' then 'withdrawn' end,
       case when l.approved_at is not null then l.lender_id
            when l.status = 'declined' then l.lender_id
            when l.status = 'cancelled' then l.borrower_id end,
       case when l.approved_at is not null then l.approved_at
            when l.status in ('declined', 'cancelled') then coalesce(l.closed_at, l.updated_at) end,
       l.requested_at
  from public.loans l
 where not exists (select 1 from public.loan_cards k where k.loan_id = l.id and k.kind = 'request');
-- approved cards
insert into public.loan_cards (conversation_id, seq, kind, loan_id, item_id, item_title, from_id, outcome, outcome_by, outcome_at, created_at)
select l.conversation_id, 0, 'approved', l.id, l.item_id, l.item_title, l.lender_id,
       case when l.status = 'approved' then null
            when l.handed_off_at is not null then 'handed_off'
            else 'cancelled' end,
       case when l.handed_off_at is not null then l.lender_id end,
       case when l.status = 'approved' then null
            when l.handed_off_at is not null then l.handed_off_at
            else coalesce(l.closed_at, l.updated_at) end,
       l.approved_at
  from public.loans l
 where l.approved_at is not null
   and not exists (select 1 from public.loan_cards k where k.loan_id = l.id and k.kind = 'approved');
-- out cards
insert into public.loan_cards (conversation_id, seq, kind, loan_id, item_id, item_title, from_id, outcome, outcome_by, outcome_at, created_at)
select l.conversation_id, 0, 'out', l.id, l.item_id, l.item_title, l.lender_id,
       case when l.status = 'handed_off' then null
            when l.status = 'returned' then 'returned_ok'
            when l.status = 'damaged' then 'damaged'
            else 'closed' end,
       case when l.status in ('returned', 'damaged') then l.lender_id end,
       case when l.status = 'handed_off' then null else coalesce(l.closed_at, l.updated_at) end,
       l.handed_off_at
  from public.loans l
 where l.handed_off_at is not null
   and not exists (select 1 from public.loan_cards k where k.loan_id = l.id and k.kind = 'out');
-- pending return-time proposals of loans in progress
insert into public.loan_cards (conversation_id, seq, kind, loan_id, item_id, item_title, from_id, due_at, created_at)
select l.conversation_id, 0, 'return_time', l.id, l.item_id, l.item_title, l.due_proposed_by, l.due_proposal_at, l.updated_at
  from public.loans l
 where l.status in ('approved', 'handed_off') and l.due_proposal_at is not null
   and not exists (select 1 from public.loan_cards k where k.loan_id = l.id and k.kind = 'return_time' and k.outcome is null);
-- open queue offers: the conversation exists already from the join, or is created now (a queue-offer start never counts toward the cap)
insert into public.loan_cards (conversation_id, seq, kind, queue_entry_id, item_id, item_title, from_id, outcome, outcome_by, outcome_at, created_at)
select public._conversation_for(i.owner_id, q.user_id, 'queue_offer', null), 0, 'queue_offer', q.id, q.item_id, i.title, i.owner_id,
       case when ln.requested_at is not null then 'claimed' end,
       case when ln.requested_at is not null then q.user_id end,
       ln.requested_at,
       coalesce(q.offered_at, q.updated_at)
  from public.queue_entries q
  join public.items i on i.id = q.item_id
  left join lateral (select l.requested_at from public.loans l
                      where l.item_id = q.item_id and l.borrower_id = q.user_id and l.status = 'requested'
                      order by l.requested_at desc limit 1) ln on true
 where q.status = 'offered'
   and not exists (select 1 from public.loan_cards k where k.queue_entry_id = q.id and k.kind = 'queue_offer');

-- messages and cards get one gap-free order per conversation: time, cards before messages at the same instant, id
create temp table _renumber on commit drop as
select s.src, s.id, row_number() over (partition by s.conversation_id order by s.created_at, s.pri, s.id) as rn
  from (select 'card' as src, k.id, k.conversation_id, k.created_at, 0 as pri from public.loan_cards k
        union all
        select 'msg', m.id, m.conversation_id, m.created_at, 1 from public.messages m) s;
update public.loan_cards k set seq = r.rn from _renumber r where r.src = 'card' and r.id = k.id;
update public.messages m set seq = r.rn from _renumber r where r.src = 'msg' and r.id = m.id;
drop table _renumber;

update public.conversations c
   set last_seq = greatest(coalesce((select max(m.seq) from public.messages m where m.conversation_id = c.id), 0),
                           coalesce((select max(k.seq) from public.loan_cards k where k.conversation_id = c.id), 0)),
       last_activity_at = greatest(c.created_at,
                                   coalesce((select max(m.created_at) from public.messages m where m.conversation_id = c.id), c.created_at),
                                   coalesce((select max(greatest(k.created_at, coalesce(k.outcome_at, k.created_at))) from public.loan_cards k where k.conversation_id = c.id), c.created_at));
-- history starts as read for both people, including the G messages sent between 26 and now
insert into public.conversation_reads (user_id, conversation_id, last_read_seq)
select u.uid, c.id, c.last_seq
  from public.conversations c
  cross join lateral (values (c.user_lo), (c.user_hi)) u (uid)
 where u.uid is not null
on conflict (user_id, conversation_id) do update set last_read_seq = excluded.last_read_seq;

alter table public.loans enable trigger loans_before_update;
alter table public.loans enable trigger loans_due_at;
alter table public.loans enable trigger loans_cards;
alter table public.queue_entries enable trigger queue_cards;

alter table public.messages alter column seq set not null;
create unique index messages_conversation_seq_uniq on public.messages (conversation_id, seq);
drop index public.messages_conversation_seq_idx;
create unique index loan_cards_conv_seq on public.loan_cards (conversation_id, seq);

-- ------------------------------------------------------------------ self-check
do $check$
declare v text; n_cards int;
begin
  if exists (select 1 from public.loans l where l.status in ('requested', 'approved', 'handed_off')
              and (select count(*) from public.loan_cards k where k.loan_id = l.id and k.outcome is null
                      and k.kind in ('request', 'approved', 'out', 'return_check')) <> 1) then
    raise exception '27 self-check: an open loan does not have exactly one open stage card';
  end if;
  if exists (select 1 from public.loans l where l.status = 'requested'
              and not exists (select 1 from public.loan_cards k where k.loan_id = l.id and k.kind = 'request' and k.outcome is null))
     or exists (select 1 from public.loans l where l.status = 'approved'
              and not exists (select 1 from public.loan_cards k where k.loan_id = l.id and k.kind = 'approved' and k.outcome is null))
     or exists (select 1 from public.loans l where l.status = 'handed_off'
              and not exists (select 1 from public.loan_cards k where k.loan_id = l.id and k.kind = 'out' and k.outcome is null)) then
    raise exception '27 self-check: the open stage card of a loan has the wrong kind';
  end if;
  if exists (select 1 from public.loans l join public.loan_cards k on k.loan_id = l.id
              where l.status in ('returned', 'damaged', 'declined', 'cancelled') and k.outcome is null) then
    raise exception '27 self-check: a closed loan has an open card';
  end if;
  if exists (select 1 from public.loans l
              where (l.status in ('approved', 'handed_off') and l.due_proposal_at is not null
                     and not exists (select 1 from public.loan_cards k where k.loan_id = l.id and k.kind = 'return_time' and k.outcome is null and k.due_at = l.due_proposal_at))
                 or ((l.due_proposal_at is null or l.status not in ('approved', 'handed_off'))
                     and exists (select 1 from public.loan_cards k where k.loan_id = l.id and k.kind = 'return_time' and k.outcome is null))) then
    raise exception '27 self-check: an open return_time card does not match the pending proposal';
  end if;
  if exists (select 1 from public.queue_entries q where q.status = 'offered' and not exists (select 1 from public.loan_cards k where k.queue_entry_id = q.id)) then
    raise exception '27 self-check: an offered queue entry has no card';
  end if;
  if exists (select 1 from public.loan_cards k join public.queue_entries q on q.id = k.queue_entry_id
              where k.kind = 'queue_offer' and k.outcome is null and q.status <> 'offered') then
    raise exception '27 self-check: an open queue_offer card whose entry is not offered';
  end if;
  if exists (select 1 from public.loans where borrower_returned_at is not null) then
    raise exception '27 self-check: a loan has a return mark before 27';
  end if;
  if exists (select 1 from public.loans l where l.handed_off_at is not null and l.handed_off_by is null
              and exists (select 1 from public.profiles p where p.id = l.lender_id)) then
    raise exception '27 self-check: a hand-off has no handed_off_by';
  end if;
  if exists (select 1 from (select conversation_id, seq from public.messages union all select conversation_id, seq from public.loan_cards) a
              group by conversation_id, seq having count(*) > 1) then
    raise exception '27 self-check: a seq is used twice in one conversation';
  end if;
  if exists (select 1 from public.conversations c
              where c.last_seq <> greatest(coalesce((select max(seq) from public.messages m where m.conversation_id = c.id), 0),
                                           coalesce((select max(seq) from public.loan_cards k where k.conversation_id = c.id), 0))) then
    raise exception '27 self-check: last_seq is not the maximum seq';
  end if;
  if exists (select 1 from (select conversation_id, row_number() over (partition by conversation_id order by seq) rn, seq
                              from (select conversation_id, seq from public.messages union all select conversation_id, seq from public.loan_cards) u) x
              where x.rn <> x.seq) then
    raise exception '27 self-check: the numbering has a gap';
  end if;
  if exists (select 1 from public.conversation_reads r join public.conversations c on c.id = r.conversation_id where r.last_read_seq > c.last_seq) then
    raise exception '27 self-check: a read mark is above last_seq';
  end if;
  if (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'loan_cards' and data_type = 'text') <> 3
     or not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'loan_cards' and column_name = 'item_title') then
    raise exception '27 self-check: loan_cards has a text column besides kind, outcome and item_title';
  end if;
  select string_agg(tgname::text, ',' order by tgname) into v from pg_trigger
   where tgrelid = 'public.loans'::regclass and not tgisinternal and (tgtype & 1) <> 0 and (tgtype & 2) = 0 and (tgtype & 16) <> 0;
  if v <> 'loans_after_change,loans_cards,loans_meeting_place' then raise exception '27 self-check: AFTER UPDATE triggers on loans are %', v; end if;
  select string_agg(tgname::text, ',' order by tgname) into v from pg_trigger
   where tgrelid = 'public.queue_entries'::regclass and not tgisinternal and (tgtype & 1) <> 0 and (tgtype & 2) = 0 and tgname in ('queue_after_change', 'queue_cards');
  if v <> 'queue_after_change,queue_cards' then raise exception '27 self-check: AFTER triggers on queue_entries are %', v; end if;
  if exists (select 1 from pg_trigger where tgrelid in ('public.loans'::regclass, 'public.queue_entries'::regclass) and not tgisinternal and tgenabled <> 'O') then
    raise exception '27 self-check: a trigger is disabled';
  end if;
  if pg_get_functiondef('public.loans_after_change()'::regprocedure) not like '%old.status = ''handed_off''%' then
    raise exception '27 self-check: loans_after_change() was not replaced';
  end if;
  if pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%borrower_returned_at%'
     or pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%damage_too_soon%'
     or pg_get_functiondef('public.accept_return_time(uuid, timestamptz)'::regprocedure) not like '%no key update%'
     or pg_get_functiondef('public.share_meeting_place(uuid)'::regprocedure) not like '%meeting_share_limit%'
     or pg_get_functiondef('public.loans_meeting_place()'::regprocedure) not like '%old.status%'
     or pg_get_functiondef('public.prepare_account_deletion()'::regprocedure) not like '%loan_cards%'
     or pg_get_functiondef('public.loans_conversation()'::regprocedure) not like '%borrower_returned_at%' then
    raise exception '27 self-check: a replaced function does not contain the new rules';
  end if;
  if exists (select 1 from unnest(array['public._card_post(uuid,text,uuid,uuid,uuid,text,uuid,timestamptz,text)', 'public._card_lock(uuid,text[],text,uuid)',
                                        'public._card_lock_entry(uuid,text,uuid)', 'public._card_stage(public.loans,text,uuid)', 'public.loans_cards()',
                                        'public.queue_cards()', 'public.loans_before_update()', 'public.loans_conversation()', 'public.loans_meeting_place()']) f
              where has_function_privilege('anon', f, 'execute') or has_function_privilege('authenticated', f, 'execute')) then
    raise exception '27 self-check: a helper or trigger function is executable by users';
  end if;
  if exists (select 1 from unnest(array['public.confirm_handoff(uuid,timestamptz)', 'public.my_unread()', 'public.my_conversations(integer,timestamptz,uuid)']) f
              where has_function_privilege('anon', f, 'execute') or not has_function_privilege('authenticated', f, 'execute')) then
    raise exception '27 self-check: confirm_handoff / my_unread / my_conversations must be executable by authenticated only';
  end if;
  if (select prosecdef from pg_proc where oid = 'public.confirm_handoff(uuid,timestamptz)'::regprocedure)
     or (select prosecdef from pg_proc where oid = 'public.my_unread()'::regprocedure)
     or (select prosecdef from pg_proc where oid = 'public.my_conversations(integer,timestamptz,uuid)'::regprocedure) then
    raise exception '27 self-check: confirm_handoff / my_unread / my_conversations must be SECURITY INVOKER';
  end if;
  if has_table_privilege('anon', 'public.loan_cards', 'select,insert,update,delete')
     or has_table_privilege('authenticated', 'public.loan_cards', 'insert,update,delete')
     or not has_table_privilege('authenticated', 'public.loan_cards', 'select') then
    raise exception '27 self-check: privileges on loan_cards are wrong (authenticated: select only; anon: none)';
  end if;
  select count(*) into n_cards from public.loan_cards;
  raise notice '27: applied. % card(s) (% open), % conversation(s) renumbered, % loan(s) with a hand-off now record who confirmed it.',
    n_cards, (select count(*) from public.loan_cards where outcome is null), (select count(*) from public.conversations),
    (select count(*) from public.loans where handed_off_by is not null);
end $check$;

commit;
