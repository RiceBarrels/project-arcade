-- project-arcade: undo 27-loan-cards.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed.
-- Roll the CODE back first (Vercel instant rollback to G); the G code never reads loan_cards. REFUSES while 28 or 29 is applied.
-- Restores the 13 body of loans_before_update, the 06 body of loans_after_change, the 26 body of loans_conversation, the 23 bodies of share_meeting_place and
-- loans_meeting_place, the 18 body of accept_return_time and the 20 body of prepare_account_deletion; drops confirm_handoff, my_conversations, my_unread, the card triggers
-- and helpers and the table loan_cards; drops loans.borrower_returned_at and loans.handed_off_by.
-- DATA LOST AND NOT REBUILDABLE FROM THE LOANS: who cancelled an accepted loan, past queue offers and their outcomes, the history of
-- return-time proposals, undo and "Not back yet" history, address-update events. Loans a borrower handed off stay valid handed_off rows
-- (the file prints how many). A loan that ended as cancelled through a blocked undo keeps its handed_off_at.
-- Message seq numbers are renumbered gap-free without the cards (26's state); read marks move to the newest position.
begin;

set local lock_timeout = '5s';
set local statement_timeout = '120s';
lock table public.profiles, public.items, public.queue_entries, public.conversations, public.conversation_reads in share row exclusive mode;
lock table public.loans, public.messages, public.reports in access exclusive mode;

do $pre$
begin
  if to_regclass('public.loan_cards') is null then
    raise exception '27 rollback: 27 is not applied (loan_cards is missing)';
  end if;
  if to_regprocedure('public.start_conversation(uuid, text, uuid)') is not null then
    raise exception '27 rollback stops: 28 is applied. Roll back 28-open-messages first';
  end if;
  if exists (select 1 from pg_trigger where tgname = 'loan_cards_realtime' and not tgisinternal) then
    raise exception '27 rollback stops: roll back the realtime file (29) first';
  end if;
  raise notice '27 rollback: % loan(s) have a return mark, % loan(s) have a hand-off confirmed by the borrower, % card(s) are deleted',
    (select count(*) from public.loans where borrower_returned_at is not null),
    (select count(*) from public.loans where handed_off_by is not null and handed_off_by = borrower_id),
    (select count(*) from public.loan_cards);
end $pre$;

-- the bodies from before 27
create or replace function public.loans_before_update() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  item_status public.item_status;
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
     or new.item_title <> old.item_title then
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
      null;
    else
      raise exception 'illegal loan transition % -> % for this user', old.status, new.status;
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

    if new.status = 'approved'   then new.approved_at   := now(); end if;
    if new.status = 'handed_off' then new.handed_off_at := now(); end if;
    if new.status in ('returned','damaged','declined','cancelled') then new.closed_at := now(); end if;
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
  end if;

  new.updated_at := now();
  return new;
end $$;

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
  elsif new.status in ('declined', 'cancelled') then
    update public.items set status = 'available' where id = new.item_id and status = 'on_loan';
    update public.queue_entries set status = 'cancelled'
      where item_id = new.item_id and user_id = new.borrower_id and status in ('waiting', 'offered');
    perform public.offer_next(new.item_id);
  end if;
  return new;
end $$;

create or replace function public.loans_conversation() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_blocked boolean;
begin
  if tg_op = 'INSERT' then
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
  return new;
end $$;

create or replace function public.share_meeting_place(p_loan uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  uid uuid := auth.uid();
  v_status text;
  v_item uuid;
  v_addr text;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  select l.status::text, l.item_id into v_status, v_item from public.loans l where l.id = p_loan and l.lender_id = uid for no key update;   -- a concurrent close waits and then deletes the snapshot this call writes; no key update lets message inserts (key share) through
  if not found then raise exception 'meeting_not_lender: only the lender can share the meeting place'; end if;
  if v_status not in ('approved', 'handed_off') then
    raise exception 'meeting_not_open: the meeting place is shared while the loan is approved or out';
  end if;
  select il.address into v_addr from public.item_locations il where il.item_id = v_item;
  if v_addr is null then raise exception 'meeting_place_missing: set a meeting place on the listing first'; end if;
  insert into public.loan_meeting_places as m (loan_id, address) values (p_loan, v_addr)
    on conflict (loan_id) do update set address = excluded.address, shared_at = now();
end $$;

create or replace function public.loans_meeting_place() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'approved' then
    insert into public.loan_meeting_places as m (loan_id, address)
      select new.id, l.address from public.item_locations l where l.item_id = new.item_id
      on conflict (loan_id) do update set address = excluded.address, shared_at = now();
  elsif new.status in ('returned', 'damaged', 'declined', 'cancelled') then
    delete from public.loan_meeting_places m where m.loan_id = new.id;
  end if;
  return null;
end $$;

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
  update public.loans
     set status = case when lender_id = uid and status = 'requested'
                       then 'declined'::public.loan_status else 'cancelled'::public.loan_status end
   where status in ('requested', 'approved') and (borrower_id = uid or lender_id = uid);

  -- the rest (items that had an approved loan are available again for a moment): nothing of the caller is public any more
  update public.items set status = 'hidden' where owner_id = uid and status <> 'hidden';

  -- end the offers still open on the caller's listings (see the header)
  update public.queue_entries set status = 'expired'
   where status = 'offered' and item_id in (select id from public.items where owner_id = uid);
end $$;
revoke execute on function public.prepare_account_deletion() from public, anon;
grant execute on function public.prepare_account_deletion() to authenticated;

drop trigger loans_cards on public.loans;
drop trigger queue_cards on public.queue_entries;
drop function public.loans_cards();
drop function public.queue_cards();
drop function public.confirm_handoff(uuid, timestamptz);
drop function public.my_conversations(integer, timestamptz, uuid);
drop function public.my_unread();
drop function public._card_stage(public.loans, text, uuid);
drop function public._card_post(uuid, text, uuid, uuid, uuid, text, uuid, timestamptz, text);
drop function public._card_lock(uuid, text[], text, uuid);
drop function public._card_lock_entry(uuid, text, uuid);
drop table public.loan_cards;

drop index if exists public.loans_handed_off_by_idx;
alter table public.loans drop column borrower_returned_at;
alter table public.loans drop column handed_off_by;

-- messages: 26's numbering (one gap-free order per conversation, texts only)
drop index public.messages_conversation_seq_uniq;
alter table public.messages alter column seq drop not null;
update public.messages m set seq = n.rn
  from (select id, row_number() over (partition by conversation_id order by seq, created_at, id) as rn from public.messages) n
 where n.id = m.id;
update public.conversations c
   set last_seq = coalesce((select max(m.seq) from public.messages m where m.conversation_id = c.id), 0);
update public.conversation_reads r set last_read_seq = c.last_seq from public.conversations c where c.id = r.conversation_id;
create index messages_conversation_seq_idx on public.messages (conversation_id, seq);

do $check$
begin
  if to_regclass('public.loan_cards') is not null
     or exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'loans' and column_name in ('borrower_returned_at', 'handed_off_by')) then
    raise exception '27 rollback self-check: loan_cards or a loans column is still there';
  end if;
  if pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%damage_too_soon%'
     or pg_get_functiondef('public.loans_before_update()'::regprocedure) like '%borrower_returned_at%'
     or pg_get_functiondef('public.share_meeting_place(uuid)'::regprocedure) like '%loan_cards%'
     or pg_get_functiondef('public.accept_return_time(uuid, timestamptz)'::regprocedure) like '%no key update%'
     or pg_get_functiondef('public.prepare_account_deletion()'::regprocedure) like '%loan_cards%'
     or pg_get_functiondef('public.loans_after_change()'::regprocedure) like '%old.status%'
     or pg_get_functiondef('public.loans_conversation()'::regprocedure) like '%borrower_returned_at%' then
    raise exception '27 rollback self-check: a restored function is wrong';
  end if;
  if exists (select 1 from public.conversations c
              where c.last_seq is distinct from (select coalesce(max(m.seq), 0) from public.messages m where m.conversation_id = c.id)) then
    raise exception '27 rollback self-check: last_seq is not the maximum message seq';
  end if;
  raise notice '27 rollback: done.';
end $check$;

commit;
