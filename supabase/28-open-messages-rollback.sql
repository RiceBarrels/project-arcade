-- project-arcade: undo 28-open-messages.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed.
-- Restores the 05 message policies (loan parties, from approval on), messages.loan_id NOT NULL, 27's loans_before_update (without the
-- 24-hour damage rule), 26's messages_guard (without the loan-status test on the 18+ exemption) and drops start_conversation. Roll the CODE back first (Vercel instant rollback to G): after this file the new
-- code can no longer send or read plain messages.
-- It REFUSES while plain messages (loan_id is null) exist, because loan_id cannot be NOT NULL with them. Deleting them is the owner's
-- decision only: edit v_discard_plain below from false to true (destructive: every plain message is deleted, reports that point at
-- one keep their copy of the text). It also refuses while the realtime file (29) is applied.
begin;

set local lock_timeout = '5s';
set local statement_timeout = '120s';
lock table public.messages in access exclusive mode;

do $pre$
declare
  v_discard_plain constant boolean := false;      -- the owner's decision only
  n int;
begin
  if to_regprocedure('public.start_conversation(uuid, text, uuid)') is null then
    raise exception '28 rollback: 28 is not applied (start_conversation is missing)';
  end if;
  if exists (select 1 from pg_trigger where tgname = 'loan_cards_realtime' and not tgisinternal) then
    raise exception '28 rollback stops: roll back the realtime file (29) first';
  end if;
  if pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%damage_unconfirmed%' then
    raise exception '28 rollback stops: loans_before_update() is not the 28 body';
  end if;
  select count(*) into n from public.messages where loan_id is null;
  if n > 0 then
    if not v_discard_plain then
      raise exception '28 rollback stops: % plain message(s) exist. Rolling back deletes them; set v_discard_plain to true at the top of this file only if the owner agreed', n;
    end if;
    delete from public.messages where loan_id is null;
    raise notice '28 rollback: deleted % plain message(s)', n;
  end if;
end $pre$;

drop function public.start_conversation(uuid, text, uuid);

drop policy messages_select on public.messages;
drop policy messages_insert on public.messages;
create policy messages_select on public.messages for select to authenticated
  using (exists (select 1 from public.loans l
                 where l.id = loan_id
                   and (select auth.uid()) in (l.borrower_id, l.lender_id)));
create policy messages_insert on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid())
              and exists (select 1 from public.loans l
                          where l.id = loan_id
                            and (select auth.uid()) in (l.borrower_id, l.lender_id)
                            and l.borrower_id is not null and l.lender_id is not null
                            and l.status in ('approved', 'handed_off', 'returned', 'damaged')));

alter table public.messages alter column loan_id set not null;

-- 26's messages_guard again (28 changed only the 18+ exemption)
create or replace function public.messages_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  c public.conversations;
  v_other uuid;
  v_blocked boolean;
  v_loan_conv uuid;
begin
  if uid is not null then new.created_at := now(); end if;        -- the client never chooses the time
  -- compatibility (permanent): the live composer sends loan_id only
  if new.conversation_id is null and new.loan_id is not null then
    select l.conversation_id into new.conversation_id from public.loans l where l.id = new.loan_id;
  end if;
  if new.conversation_id is null then
    if uid is null then raise exception 'conversation_not_found'; end if;
    return new;                                                   -- RLS / NOT NULL refuse it
  end if;
  select * into c from public.conversations where id = new.conversation_id;
  -- not the sender, or not a member: RLS refuses; no error of ours (D15)
  if uid is not null and (new.sender_id is distinct from uid or not found
                     or (uid is distinct from c.user_lo and uid is distinct from c.user_hi)) then
    return new;
  end if;
  if not found then raise exception 'conversation_not_found'; end if;
  if new.loan_id is not null then
    select l.conversation_id into v_loan_conv from public.loans l where l.id = new.loan_id;
    if v_loan_conv is distinct from new.conversation_id then
      raise exception 'message_loan_mismatch: that loan belongs to another conversation';
    end if;
  end if;
  if uid is not null then
    -- one sender's inserts run one at a time, so the limits below hold under parallel inserts
    perform pg_advisory_xact_lock(hashtextextended('arcade.msg:' || uid::text, 0));
    perform public._pair_lock(c.user_lo, c.user_hi, false);
    if c.user_lo is null or c.user_hi is null then
      raise exception 'message_closed: the other member is gone';
    end if;
    select public._blocked(c.user_lo, c.user_hi) into v_blocked;
    if v_blocked then
      raise exception 'message_unavailable: you cannot send messages to this member';
    end if;
    if new.loan_id is null
       and not exists (select 1 from public.profiles p where p.id = uid and p.over_18_confirmed) then
      raise exception 'message_adult_only: confirm that you are 18 or older to send messages';
    end if;
  end if;
  new.seq := public._next_seq(new.conversation_id);
  return new;
end $$;

-- 27's body again (the 28 body added only the damage_unconfirmed rule)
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

do $check$
begin
  if to_regprocedure('public.start_conversation(uuid, text, uuid)') is not null then raise exception '28 rollback self-check: start_conversation still exists'; end if;
  if (select is_nullable from information_schema.columns where table_schema = 'public' and table_name = 'messages' and column_name = 'loan_id') <> 'NO' then
    raise exception '28 rollback self-check: messages.loan_id is nullable';
  end if;
  if pg_get_functiondef('public.loans_before_update()'::regprocedure) like '%damage_unconfirmed%'
     or pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%borrower_returned_at%' then
    raise exception '28 rollback self-check: loans_before_update() is not the 27 body';
  end if;
  if pg_get_functiondef('public.messages_guard()'::regprocedure) like '%''handed_off''%' then
    raise exception '28 rollback self-check: messages_guard() is not the 26 body';
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'messages' and policyname = 'messages_insert' and with_check like '%approved%') then
    raise exception '28 rollback self-check: messages_insert is not the 05 policy';
  end if;
  raise notice '28 rollback: done. Read marks stay where 28 moved them.';
end $check$;

commit;
