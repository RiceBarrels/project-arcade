-- project-arcade: open messages (messages batch, step 3 of 3). Applied WITH the code deploy, by hand in the Supabase SQL editor
-- (project-arcade, NOT huarencars). NOT executed anywhere yet. Undo: 28-open-messages-rollback.sql (refuses while 29 is applied, and
-- while plain messages exist). Plan: docs/messages-plan.md, section 2.3 and the review rounds.
--
-- What it does:
--   * messages.loan_id becomes optional: a plain message belongs to a conversation, not to a loan;
--   * messages_select / messages_insert: membership of the conversation instead of "party of an approved loan" (this also opens
--     texting on old loans of any status: the pair has one conversation now);
--   * start_conversation(): creates the pair's conversation and the first message in one transaction, retry-safe by client_id;
--   * messages_guard (second version, 26's with one rule changed): the 18+ exemption of a message that names a loan covers only a loan
--     that is approved, handed_off, returned or damaged (what the 05 insert policy allowed until now); the widened policy would
--     otherwise let a member who has not confirmed 18+ send messages tied to any loan, even a requested or declined one;
--   * loans_before_update (third version, 27's plus one rule): a damage report on a hand-off only the lender confirmed waits
--     24 hours (damage_unconfirmed), unless the borrower has set the return mark;
--   * every read mark is moved to the newest position, so activity the G code produced between 27 and now does not show as unread.
-- Safe with the live G code for hours (Skew Protection keeps G tabs working for up to 12 hours): G's composer inserts {loan_id,
-- sender_id, body}, which passes the new insert policy; G cannot create plain messages from its screens. The one visible change for G:
-- a G lender's damage report on a hand-off confirmed only by the lender gets G's generic error for its first 24 hours.
begin;

set local lock_timeout = '5s';
set local statement_timeout = '120s';

lock table public.messages in access exclusive mode;
lock table public.conversations, public.conversation_reads in share row exclusive mode;

-- ------------------------------------------------------------------ pre-check (stops with a message, applies nothing)
do $pre$
begin
  if to_regclass('public.loan_cards') is null or to_regclass('public.conversations') is null then
    raise exception '28 needs 26 and 27 (conversations, loan_cards)';
  end if;
  if to_regprocedure('public.start_conversation(uuid, text, uuid)') is not null then
    raise exception '28 stops: start_conversation() already exists (28 is applied)';
  end if;
  if pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%borrower_returned_at%'
     or pg_get_functiondef('public.loans_before_update()'::regprocedure) like '%damage_unconfirmed%' then
    raise exception '28 stops: loans_before_update() is not the 27 body';
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'messages' and policyname = 'messages_select'
                   and qual like '%loans%')
     or not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'messages' and policyname = 'messages_insert'
                   and with_check like '%approved%') then
    raise exception '28 stops: the messages policies are not the 05 ones';
  end if;
  if pg_get_functiondef('public.messages_guard()'::regprocedure) not like '%message_adult_only%'
     or pg_get_functiondef('public.messages_guard()'::regprocedure) like '%''handed_off''%' then
    raise exception '28 stops: messages_guard() is not the 26 body';
  end if;
  if (select is_nullable from information_schema.columns where table_schema = 'public' and table_name = 'messages' and column_name = 'loan_id') <> 'NO' then
    raise exception '28 stops: messages.loan_id is already nullable';
  end if;
  if to_regclass('public.loan_reads') is not null then
    raise exception '28 stops: the old realtime file 21 is applied (public.loan_reads exists); ask the database session';
  end if;
end $pre$;

-- ------------------------------------------------------------------ messages: plain messages and membership policies
alter table public.messages alter column loan_id drop not null;

drop policy messages_select on public.messages;
create policy messages_select on public.messages for select to authenticated
  using (exists (select 1 from public.conversations c
                  where c.id = conversation_id and (select auth.uid()) in (c.user_lo, c.user_hi)));

-- The coalesce form holds whether WITH CHECK sees the row before or after the BEFORE trigger's conversation fill.
-- Both members must still exist; blocks, 18+ and the limits are enforced by messages_guard and messages_rate_limit (26).
drop policy messages_insert on public.messages;
create policy messages_insert on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid())
              and exists (select 1 from public.conversations c
                           where c.id = coalesce(conversation_id, (select l.conversation_id from public.loans l where l.id = loan_id))
                             and (select auth.uid()) in (c.user_lo, c.user_hi)
                             and c.user_lo is not null and c.user_hi is not null));

-- ------------------------------------------------------------------ start_conversation
-- The first message of a pair, or a retry of it. Returns the conversation id in every case (a retry with the same client_id returns
-- the same id and inserts nothing). messages_guard and the rate limit still run on the insert.
create function public.start_conversation(p_other uuid, p_body text, p_client_id uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_conv uuid;
  v_blocked boolean;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  -- the same lock messages_guard takes: a retry and its original run one after the other
  perform pg_advisory_xact_lock(hashtextextended('arcade.msg:' || uid::text, 0));
  if p_client_id is not null then
    select m.conversation_id into v_conv from public.messages m where m.sender_id = uid and m.client_id = p_client_id;
    if found then return v_conv; end if;
  end if;
  if p_other is not null and p_other = uid then raise exception 'message_self: you cannot message yourself'; end if;
  if p_other is null or not exists (select 1 from public.profiles p where p.id = p_other) then
    raise exception 'member_not_found: that member does not exist';
  end if;
  if not exists (select 1 from public.profiles p where p.id = uid and p.over_18_confirmed) then
    raise exception 'message_adult_only: confirm that you are 18 or older to send messages';
  end if;
  perform public._pair_lock(uid, p_other, false);
  select public._blocked(uid, p_other) into v_blocked;
  if v_blocked then
    raise exception 'message_unavailable: you cannot send messages to this member';
  end if;
  v_conv := public._conversation_for(uid, p_other, 'message', uid);       -- the daily cap applies only when a new row is made
  insert into public.messages (conversation_id, sender_id, body, client_id)
  values (v_conv, uid, p_body, p_client_id)
  on conflict (sender_id, client_id) do nothing;
  return v_conv;
end $$;
revoke execute on function public.start_conversation(uuid, text, uuid) from public, anon;
grant execute on function public.start_conversation(uuid, text, uuid) to authenticated;

-- ------------------------------------------------------------------ messages_guard: the 26 body, word for word, except the 18+ line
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
    -- (28) a message that names a loan is exempt only while the loan is approved, handed_off, returned or damaged (today's rule); plain messages and
    -- messages on a requested, declined or cancelled loan need the 18+ confirmation
    if not exists (select 1 from public.profiles p where p.id = uid and p.over_18_confirmed)
       and not (new.loan_id is not null
                and exists (select 1 from public.loans l
                             where l.id = new.loan_id and l.status in ('approved', 'handed_off', 'returned', 'damaged'))) then
      raise exception 'message_adult_only: confirm that you are 18 or older to send messages';
    end if;
  end if;
  new.seq := public._next_seq(new.conversation_id);
  return new;
end $$;

-- ------------------------------------------------------------------ the third loans_before_update (27's body plus damage_unconfirmed, nothing else)
create or replace function public.loans_before_update() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  item_status public.item_status;
  v_undo_hours constant int := 24;
  v_unconfirmed_hours constant int := 24;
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
      -- 28: a hand-off only the lender confirmed needs 24 hours, unless the borrower has confirmed receipt by setting the return mark
      if old.handed_off_by is distinct from old.borrower_id
         and old.borrower_returned_at is null
         and not exists (select 1 from public.loan_cards k where k.loan_id = old.id and k.kind = 'return_check')
         and old.handed_off_at > now() - make_interval(hours => v_unconfirmed_hours) then
        raise exception 'damage_unconfirmed: a damage report on a hand-off the borrower did not confirm is possible 24 hours after it';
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

-- ------------------------------------------------------------------ nothing the G code did since 27 shows as unread
insert into public.conversation_reads as r (user_id, conversation_id, last_read_seq)
select u.uid, c.id, c.last_seq
  from public.conversations c
  cross join lateral (values (c.user_lo), (c.user_hi)) u (uid)
 where u.uid is not null
on conflict (user_id, conversation_id) do update set last_read_seq = excluded.last_read_seq
 where r.last_read_seq < excluded.last_read_seq;

-- ------------------------------------------------------------------ self-check
do $check$
begin
  if (select is_nullable from information_schema.columns where table_schema = 'public' and table_name = 'messages' and column_name = 'loan_id') <> 'YES' then
    raise exception '28 self-check: messages.loan_id is not nullable';
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'messages' and policyname = 'messages_select'
                   and qual like '%conversations%' and qual not like '%approved%')
     or not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'messages' and policyname = 'messages_insert'
                   and with_check like '%conversations%' and with_check ilike '%coalesce%' and with_check not like '%approved%') then
    raise exception '28 self-check: the messages policies do not have the new bodies';
  end if;
  if has_function_privilege('anon', 'public.start_conversation(uuid,text,uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.start_conversation(uuid,text,uuid)', 'execute')
     or not (select prosecdef from pg_proc where oid = 'public.start_conversation(uuid,text,uuid)'::regprocedure) then
    raise exception '28 self-check: start_conversation must be SECURITY DEFINER and executable by authenticated only';
  end if;
  if pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%damage_unconfirmed%'
     or pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%borrower_returned_at%'
     or has_function_privilege('anon', 'public.loans_before_update()', 'execute')
     or has_function_privilege('authenticated', 'public.loans_before_update()', 'execute') then
    raise exception '28 self-check: loans_before_update() is wrong';
  end if;
  if pg_get_functiondef('public.messages_guard()'::regprocedure) not like '%''handed_off''%'
     or has_function_privilege('anon', 'public.messages_guard()', 'execute')
     or has_function_privilege('authenticated', 'public.messages_guard()', 'execute') then
    raise exception '28 self-check: messages_guard() is wrong';
  end if;
  if exists (select 1 from public.conversation_reads r join public.conversations c on c.id = r.conversation_id where r.last_read_seq <> c.last_seq) then
    raise exception '28 self-check: a read mark is not at last_seq';
  end if;
  raise notice '28: applied. Plain messages and start_conversation() are open; % read mark(s) moved to the newest position.', (select count(*) from public.conversation_reads);
end $check$;

commit;
