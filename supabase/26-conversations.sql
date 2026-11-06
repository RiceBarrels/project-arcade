-- project-arcade: one conversation per pair of members (messages batch, step 1 of 3). Run after 25, while the batch G code is live,
-- by hand in the Supabase SQL editor (project-arcade, NOT huarencars), at a quiet moment. NOT executed anywhere yet.
-- Undo: 26-conversations-rollback.sql (refuses while 27 is applied). Plan: docs/messages-plan.md, section 2.1 and the review rounds.
--
-- What it adds (nothing changes on screen for the live code):
--   * conversations (one row per pair, last_seq for ordering), conversation_reads (read marks), blocks;
--   * messages.conversation_id / client_id / seq, loans.conversation_id, reports.reported_message_id / message_snapshot;
--   * private helpers (_actor, _blocked, _pair_lock, _next_seq, _conversation_cap, _conversation_for);
--   * triggers: loans_conversation, queue_join_guard, messages_guard, reports_before_insert; messages_rate_limit is replaced
--     (30 texts a minute and 300 an hour per sender, no thread cap), queue_guard / loans_ack_damage / reports_rate_limit get a
--     "not your row" guard so a stranger can never learn anything from their errors;
--   * RPCs: conversation_with, conversation_state, mark_conversation_read, block_member, unblock_member;
--   * policies: reports_insert (message reports), queue_delete (expired rows only); authenticated loses update / delete on messages;
--   * a backfill: one conversation per pair that shares a loan (or per loan that lost a party), every message and loan linked,
--     messages numbered, history marked as read.
-- The messages policies stay the 05 ones (loan parties, from approval on) until 28. 21-realtime.sql is never applied (29 replaces it).
-- Locks: ACCESS EXCLUSIVE on loans, messages, reports (ALTER TABLE needs it anyway), SHARE ROW EXCLUSIVE on profiles, items and
-- queue_entries, for well under a second on these table sizes; lock_timeout 5 s makes a busy moment fail instead of wait.
begin;

set local lock_timeout = '5s';
set local statement_timeout = '120s';

lock table public.profiles, public.items, public.queue_entries in share row exclusive mode;
lock table public.loans, public.messages, public.reports in access exclusive mode;

-- ------------------------------------------------------------------ pre-check (stops with a message, applies nothing)
do $pre$
begin
  if to_regprocedure('public.prepare_account_deletion()') is null
     or to_regclass('public.loan_meeting_places') is null
     or not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'loans' and column_name = 'due_proposal_at')
     or not exists (select 1 from pg_trigger where tgname = 'messages_rate_limit' and tgrelid = 'public.messages'::regclass and not tgisinternal) then
    raise exception '26 needs 01-20 and 23-25 (loans.due_proposal_at, loan_meeting_places, prepare_account_deletion(), messages_rate_limit)';
  end if;
  if to_regclass('public.loan_reads') is not null
     or exists (select 1 from pg_trigger where tgname = 'messages_realtime_ins' and not tgisinternal) then
    raise exception '26 stops: the old realtime file 21 is applied (public.loan_reads or messages_realtime_ins exists). It was removed from the repository and is replaced by 29; ask the database session before going on';
  end if;
  if to_regclass('public.conversations') is not null then
    raise exception '26 stops: public.conversations already exists (26 is applied)';
  end if;
  -- the bodies this file replaces must be the ones in the repo (a hand-edited production body stops the file)
  if pg_get_functiondef('public.messages_rate_limit()'::regprocedure) not like '%thread_full%'
     or pg_get_functiondef('public.messages_rate_limit()'::regprocedure) like '%per minute%' then
    raise exception '26 stops: messages_rate_limit() is not the 13 body';
  end if;
  if pg_get_functiondef('public.queue_guard()'::regprocedure) not like '%illegal queue transition%'
     or pg_get_functiondef('public.queue_guard()'::regprocedure) like '%row-level security%' then
    raise exception '26 stops: queue_guard() is not the 06 body';
  end if;
  if pg_get_functiondef('public.loans_ack_damage()'::regprocedure) not like '%damage_price_changed%'
     or pg_get_functiondef('public.loans_ack_damage()'::regprocedure) like '%row-level security%' then
    raise exception '26 stops: loans_ack_damage() is not the 17 body';
  end if;
  if pg_get_functiondef('public.reports_rate_limit()'::regprocedure) not like '%report_rate_limited%'
     or pg_get_functiondef('public.reports_rate_limit()'::regprocedure) like '%reporter_id is distinct from%' then
    raise exception '26 stops: reports_rate_limit() is not the 13 body';
  end if;
  if (select array_agg(tgname::text order by tgname) from pg_trigger
       where tgrelid = 'public.loans'::regclass and not tgisinternal and (tgtype & 2) <> 0 and (tgtype & 4) <> 0)
     is distinct from array['loans_ack_damage', 'loans_before_insert', 'loans_due_at'] then
    raise exception '26 stops: the BEFORE INSERT triggers on loans are not loans_ack_damage, loans_before_insert, loans_due_at';
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'messages' and policyname = 'messages_insert')
     or not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'reports' and policyname = 'reports_insert')
     or not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'queue_entries' and policyname = 'queue_delete') then
    raise exception '26 stops: an expected policy (messages_insert, reports_insert, queue_delete) is missing';
  end if;
  if exists (select 1 from public.messages m where not exists (select 1 from public.loans l where l.id = m.loan_id)) then
    raise exception '26 stops: a message without a loan exists (the foreign key should make that impossible)';
  end if;
end $pre$;

-- ------------------------------------------------------------------ tables
create table public.conversations (
  id               uuid primary key default gen_random_uuid(),
  user_lo          uuid references public.profiles (id) on delete set null,
  user_hi          uuid references public.profiles (id) on delete set null,
  started_via      text not null check (started_via in ('message', 'request', 'queue', 'queue_offer', 'backfill')),
  created_by       uuid references public.profiles (id) on delete set null,   -- who started it (the daily cap); null = system or backfill
  origin_loan_id   uuid unique references public.loans (id),                 -- backfill only: a loan that had already lost a party
  created_at       timestamptz not null default now(),
  last_seq         bigint not null default 0,                                -- bumped under this row's lock (_next_seq)
  last_activity_at timestamptz not null default now(),                       -- list order only; moves with last_seq
  constraint conversations_pair_order check (user_lo is null or user_hi is null or user_lo < user_hi),
  constraint conversations_pair unique (user_lo, user_hi)                    -- NULLs are distinct: deleted people never collide
);
create index conversations_lo_idx on public.conversations (user_lo, last_activity_at desc, id desc) where user_lo is not null;
create index conversations_hi_idx on public.conversations (user_hi, last_activity_at desc, id desc) where user_hi is not null;
create index conversations_started_idx on public.conversations (created_by, created_at) where created_by is not null;
comment on table public.conversations is
  'One row per pair of members. Plain messages and loan cards share its seq order. Never deleted: a deleted member just becomes NULL.';

create table public.conversation_reads (
  user_id         uuid not null references public.profiles (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  last_read_seq   bigint not null default 0,
  primary key (user_id, conversation_id)
);
create index conversation_reads_conv_idx on public.conversation_reads (conversation_id);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint blocks_not_self check (blocker_id <> blocked_id)
);
create index blocks_blocked_idx on public.blocks (blocked_id);

alter table public.conversations      enable row level security;
alter table public.conversation_reads enable row level security;
alter table public.blocks             enable row level security;
revoke all on public.conversations, public.conversation_reads, public.blocks from public, anon, authenticated;
grant select on public.conversations, public.conversation_reads, public.blocks to authenticated;

create policy conversations_select on public.conversations for select to authenticated
  using ((select auth.uid()) in (user_lo, user_hi));
create policy conversation_reads_select on public.conversation_reads for select to authenticated
  using (user_id = (select auth.uid()));
create policy blocks_select on public.blocks for select to authenticated
  using (blocker_id = (select auth.uid()));          -- the blocked person never sees the row

-- ------------------------------------------------------------------ column changes
alter table public.messages
  add column conversation_id uuid references public.conversations (id),   -- NOT NULL after the backfill
  add column client_id uuid,                                              -- composer-generated, retry-safe
  add column seq bigint;                                                  -- position in the conversation; NOT NULL and unique in 27
alter table public.loans add column conversation_id uuid references public.conversations (id);   -- NOT NULL after the backfill
alter table public.reports
  add column reported_message_id uuid references public.messages (id) on delete set null,
  add column message_snapshot text check (char_length(message_snapshot) <= 2000);

-- one open report per message; the per-person index applies to reports without a message (O4 A)
drop index public.reports_one_open_user_idx;
create unique index reports_one_open_user_idx on public.reports (reporter_id, reported_user_id)
  where status = 'open' and reported_user_id is not null and reported_message_id is null;
create unique index reports_one_open_message_idx on public.reports (reporter_id, reported_message_id)
  where status = 'open' and reported_message_id is not null;

-- ------------------------------------------------------------------ private helpers (definer, revoked from everyone)
-- The caller's id, but only while that profile still exists. Card actor columns use it so an account deletion never writes
-- the leaver's id into a foreign key (D36).
create function public._actor() returns uuid
language sql stable security definer set search_path = '' as $$
  select p.id from public.profiles p where p.id = auth.uid()
$$;

-- A block exists in either direction.
create function public._blocked(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks
                  where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a))
$$;

-- Pair lock against block races (D14). Callers check _blocked in a LATER statement (READ COMMITTED takes a new snapshot per statement).
create function public._pair_lock(a uuid, b uuid, p_exclusive boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare k bigint;
begin
  if a is null or b is null then return; end if;
  k := hashtextextended('arcade.pair:' || least(a::text, b::text) || ':' || greatest(a::text, b::text), 0);
  if p_exclusive then perform pg_advisory_xact_lock(k); else perform pg_advisory_xact_lock_shared(k); end if;
end $$;

-- The next position in a conversation. The row lock orders every write of one conversation, so numbers follow commit order.
create function public._next_seq(p_conversation uuid) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v bigint;
begin
  update public.conversations
     set last_seq = last_seq + 1, last_activity_at = greatest(last_activity_at, clock_timestamp())
   where id = p_conversation
  returning last_seq into v;
  if v is null then raise exception 'conversation_not_found'; end if;
  return v;
end $$;

-- New conversations one member may start in 24 hours (message, request or queue join to someone new). One constant for 26 and 28.
create function public._conversation_cap() returns integer
language sql immutable set search_path = '' as $$ select 20 $$;

-- Finds or creates the pair's conversation. Callers hold the pair lock first.
create function public._conversation_for(p_a uuid, p_b uuid, p_via text, p_creator uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  lo uuid; hi uuid; v_id uuid;
begin
  if p_a is null or p_b is null then raise exception 'member_not_found: that member does not exist'; end if;
  if p_a = p_b then raise exception 'message_self: you cannot message yourself'; end if;
  lo := least(p_a, p_b); hi := greatest(p_a, p_b);
  select c.id into v_id from public.conversations c where c.user_lo = lo and c.user_hi = hi;
  if v_id is not null then return v_id; end if;

  if p_via in ('message', 'request', 'queue') and p_creator is not null and auth.uid() is not null then
    perform pg_advisory_xact_lock(hashtextextended('arcade.conv_start:' || p_creator::text, 0));
    select c.id into v_id from public.conversations c where c.user_lo = lo and c.user_hi = hi;   -- a racing start may have finished meanwhile
    if v_id is not null then return v_id; end if;
    if (select count(*) from public.conversations c
         where c.created_by = p_creator and c.started_via in ('message', 'request', 'queue')
           and c.created_at > now() - interval '24 hours') >= public._conversation_cap() then
      raise exception 'conversation_cap_reached: you have started as many new conversations as you can in 24 hours';
    end if;
  end if;

  insert into public.conversations (user_lo, user_hi, started_via, created_by)
  values (lo, hi, p_via, p_creator)
  on conflict (user_lo, user_hi) do nothing
  returning id into v_id;
  if v_id is null then
    select c.id into v_id from public.conversations c where c.user_lo = lo and c.user_hi = hi;   -- lost a race: the winner's start counts
  end if;
  return v_id;
end $$;

revoke execute on function public._actor(), public._blocked(uuid, uuid), public._pair_lock(uuid, uuid, boolean),
  public._next_seq(uuid), public._conversation_cap(), public._conversation_for(uuid, uuid, text, uuid)
  from public, anon, authenticated;

-- ------------------------------------------------------------------ guards on older triggers: a stranger never learns anything (D15, review F6)
-- BEFORE ROW triggers run before RLS WITH CHECK, so an error raised for somebody else's row would reach a caller RLS refuses.
-- The first BEFORE INSERT trigger of loans and queue_entries, and the report limit, now raise exactly what RLS raises.
create or replace function public.loans_ack_damage() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  cur_price numeric;
  cur_waived boolean;
begin
  if auth.uid() is null then
    return new;                                   -- SQL editor / service role: manual repairs are not blocked
  end if;
  if new.borrower_id is distinct from auth.uid() then
    raise exception 'new row violates row-level security policy for table "loans"' using errcode = '42501';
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

create or replace function public.queue_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null and new.user_id is distinct from auth.uid() then
      raise exception 'new row violates row-level security policy for table "queue_entries"' using errcode = '42501';
    end if;
    new.created_at := now();        -- rank is assigned by the server, never by the client
    return new;
  end if;
  if new.user_id <> old.user_id or new.item_id <> old.item_id or new.created_at <> old.created_at then
    raise exception 'queue_entries.user_id/item_id/created_at are immutable';
  end if;
  if new.status <> old.status and (old.status, new.status) not in (
       ('waiting','offered'), ('waiting','cancelled'), ('waiting','fulfilled'),
       ('offered','fulfilled'), ('offered','cancelled'), ('offered','expired')) then
    raise exception 'illegal queue transition % -> %', old.status, new.status;
  end if;
  return new;
end $$;

create or replace function public.reports_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and new.reporter_id is not distinct from auth.uid() and (select count(*) from public.reports
        where reporter_id = new.reporter_id and created_at > now() - interval '24 hours') >= 10 then
    raise exception 'report_rate_limited: at most 10 reports per day';
  end if;
  return new;
end $$;

-- ------------------------------------------------------------------ queue deletes: expired rows only (F5)
-- The app's only delete is "dismiss" of an expired row. A waiting or offered row is left with a status change, which offers onward.
drop policy queue_delete on public.queue_entries;
create policy queue_delete on public.queue_entries for delete to authenticated
  using (user_id = (select auth.uid()) and status = 'expired');

-- ------------------------------------------------------------------ messages: no update / delete for members (F2)
-- (no policy allowed them, but the table grant did; the 05 account deletion runs as the definer and is not affected)
revoke update, delete on public.messages from authenticated;

-- ------------------------------------------------------------------ backfill (before the new triggers exist; 21 is not applied, no realtime event)
-- 1. one conversation per unordered pair that shares a loan
insert into public.conversations (user_lo, user_hi, started_via, created_by, created_at)
select least(l.borrower_id, l.lender_id), greatest(l.borrower_id, l.lender_id), 'backfill', null, min(l.requested_at)
  from public.loans l
 where l.borrower_id is not null and l.lender_id is not null
 group by 1, 2;
-- 2. one conversation per loan that already lost a party
insert into public.conversations (user_lo, user_hi, started_via, created_by, created_at, origin_loan_id)
select coalesce(l.borrower_id, l.lender_id), null, 'backfill', null, l.requested_at, l.id
  from public.loans l
 where l.borrower_id is null or l.lender_id is null;
-- 3. loans.conversation_id. loans_before_update and loans_due_at fire on any update, so they are off for this one statement.
alter table public.loans disable trigger loans_before_update;
alter table public.loans disable trigger loans_due_at;
update public.loans l set conversation_id = c.id
  from public.conversations c
 where (l.borrower_id is not null and l.lender_id is not null
        and c.user_lo = least(l.borrower_id, l.lender_id) and c.user_hi = greatest(l.borrower_id, l.lender_id))
    or c.origin_loan_id = l.id;
alter table public.loans enable trigger loans_before_update;
alter table public.loans enable trigger loans_due_at;
-- 4. messages follow their loan; numbered per conversation in time order
update public.messages m set conversation_id = l.conversation_id from public.loans l where l.id = m.loan_id;
update public.messages m set seq = n.rn
  from (select id, row_number() over (partition by conversation_id order by created_at, id) as rn from public.messages) n
 where n.id = m.id;
update public.conversations c set last_seq = x.mx
  from (select conversation_id, max(seq) as mx from public.messages group by conversation_id) x
 where x.conversation_id = c.id;
-- 5. list order
update public.conversations c
   set last_activity_at = coalesce((select max(m.created_at) from public.messages m where m.conversation_id = c.id), c.created_at);
-- 6. history starts as read for both people
insert into public.conversation_reads (user_id, conversation_id, last_read_seq)
select u.uid, c.id, c.last_seq
  from public.conversations c
  cross join lateral (values (c.user_lo), (c.user_hi)) u (uid)
 where u.uid is not null;
-- 7. now the columns can be required
alter table public.messages alter column conversation_id set not null;
alter table public.loans    alter column conversation_id set not null;
alter table public.messages add constraint messages_client_once unique (sender_id, client_id);   -- NULLs are distinct
create index messages_conversation_seq_idx on public.messages (conversation_id, seq);
create index messages_sender_time_idx on public.messages (sender_id, created_at);   -- the per-minute and per-hour counts
create index loans_conversation_idx on public.loans (conversation_id);

-- restore blocks kept by a rolled-back 26 (D38), only for pairs that still exist
do $restore$
begin
  if to_regclass('public.blocks_rollback_backup') is not null then
    insert into public.blocks (blocker_id, blocked_id, created_at)
    select b.blocker_id, b.blocked_id, b.created_at
      from public.blocks_rollback_backup b
     where exists (select 1 from public.profiles p where p.id = b.blocker_id)
       and exists (select 1 from public.profiles p where p.id = b.blocked_id)
    on conflict do nothing;
    raise notice '26: restored % block(s) from blocks_rollback_backup', (select count(*) from public.blocks);
    drop table public.blocks_rollback_backup;
  end if;
end $restore$;

-- ------------------------------------------------------------------ triggers
-- Loans: the pair's conversation is found or created at insert; a block refuses a request and an approval.
create function public.loans_conversation() returns trigger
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
create trigger loans_conversation before insert or update on public.loans
  for each row execute function public.loans_conversation();

-- Queue joins: a block refuses, 3 joins per member and item in 7 days, and the join opens the pair's conversation (D16).
create function public.queue_join_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid; v_blocked boolean;
begin
  if auth.uid() is not null and new.user_id is distinct from auth.uid() then
    return new;                                     -- RLS refuses somebody else's row (D15)
  end if;
  select i.owner_id into v_owner from public.items i where i.id = new.item_id;
  if v_owner is null or v_owner = new.user_id then return new; end if;
  perform public._pair_lock(new.user_id, v_owner, false);
  select public._blocked(new.user_id, v_owner) into v_blocked;
  if v_blocked then
    raise exception 'queue_unavailable: you cannot join this queue';
  end if;
  if auth.uid() is not null and (select count(*) from public.queue_entries q
        where q.user_id = new.user_id and q.item_id = new.item_id
          and q.created_at > now() - interval '7 days') >= 3 then
    raise exception 'too_many_joins_for_item: you joined this queue too often; try again later';
  end if;
  perform public._conversation_for(new.user_id, v_owner, 'queue', new.user_id);
  return new;
end $$;
create trigger queue_join_guard before insert on public.queue_entries
  for each row execute function public.queue_join_guard();

-- Messages: ordering, compatibility with the live composer, membership, blocks, 18+.
create function public.messages_guard() returns trigger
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
create trigger messages_guard before insert on public.messages
  for each row execute function public.messages_guard();

-- Rate limits. Both constants are here: 30 texts a minute and 300 an hour per sender. No cap per thread any more (thread_full is retired).
-- Only your own rows are counted, so nobody can test whether somebody else is limited. messages_guard (name sorts first) holds the sender lock.
create or replace function public.messages_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_per_minute constant int := 30;
  v_per_hour   constant int := 300;
begin
  if auth.uid() is not null and new.sender_id is not distinct from auth.uid() then
    if (select count(*) from public.messages
         where sender_id = new.sender_id and created_at > now() - interval '1 minute') >= v_per_minute then
      raise exception 'message_rate_limited: at most 30 messages per minute';
    end if;
    if (select count(*) from public.messages
         where sender_id = new.sender_id and created_at > now() - interval '1 hour') >= v_per_hour then
      raise exception 'message_rate_limited: at most 300 messages per hour';
    end if;
  end if;
  return new;
end $$;

-- Reports: the time is the server's, and a reported message is copied (the copy stays after the sender deletes the account).
create function public.reports_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    if new.reporter_id is distinct from auth.uid() then return new; end if;   -- RLS refuses (D15)
    new.created_at := now();
  end if;
  new.message_snapshot := (select m.body from public.messages m where m.id = new.reported_message_id);   -- any client value is ignored
  return new;
end $$;
create trigger reports_before_insert before insert on public.reports
  for each row execute function public.reports_before_insert();

revoke execute on function public.loans_conversation(), public.queue_join_guard(), public.messages_guard(), public.reports_before_insert()
  from public, anon, authenticated;
revoke execute on function public.loans_ack_damage(), public.queue_guard(), public.reports_rate_limit(), public.messages_rate_limit()
  from public, anon, authenticated;

-- message reports: only a member of the conversation, only on the other person's text
drop policy reports_insert on public.reports;
create policy reports_insert on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and status = 'open'
              and ((reported_item_id is null) <> (reported_user_id is null))
              and (reported_message_id is null
                   or (reported_user_id is not null
                       and exists (select 1 from public.messages m join public.conversations c on c.id = m.conversation_id
                                    where m.id = reported_message_id
                                      and m.sender_id = reported_user_id
                                      and m.sender_id <> (select auth.uid())
                                      and (select auth.uid()) in (c.user_lo, c.user_hi)))));

-- ------------------------------------------------------------------ RPCs (authenticated only)
-- What /messages/with/<id> needs: one answer for "does that member exist, is it me, is there a chat, can I start one".
create function public.conversation_with(p_other uuid)
returns table (conversation_id uuid, state text)
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_id uuid;
  v_blocked boolean;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  if p_other is not null and p_other = uid then
    return query select null::uuid, 'self'::text; return;
  end if;
  if p_other is null or not exists (select 1 from public.profiles p where p.id = p_other) then
    return query select null::uuid, 'not_found'::text; return;
  end if;
  select c.id into v_id from public.conversations c
   where c.user_lo = least(uid, p_other) and c.user_hi = greatest(uid, p_other);
  select public._blocked(uid, p_other) into v_blocked;
  if v_blocked then
    return query select v_id, 'unavailable'::text; return;
  end if;
  if v_id is not null then
    return query select v_id, 'ok'::text; return;
  end if;
  if not exists (select 1 from public.profiles p where p.id = uid and p.over_18_confirmed) then
    return query select null::uuid, 'adult_only'::text; return;
  end if;
  if (select count(*) from public.conversations c
       where c.created_by = uid and c.started_via in ('message', 'request', 'queue')
         and c.created_at > now() - interval '24 hours') >= public._conversation_cap() then
    return query select null::uuid, 'cap_reached'::text; return;
  end if;
  return query select null::uuid, 'ok'::text;
end $$;

-- Can the caller send in this conversation right now, and if not, why (no writes).
create function public.conversation_state(p_conversation uuid)
returns table (can_send boolean, reason text)
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  c public.conversations;
  v_other uuid;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  select * into c from public.conversations where id = p_conversation;
  if not found or (uid is distinct from c.user_lo and uid is distinct from c.user_hi) then
    return query select false, 'not_member'::text; return;      -- also an unknown id
  end if;
  if c.user_lo is null or c.user_hi is null then
    return query select false, 'deleted'::text; return;
  end if;
  v_other := case when c.user_lo = uid then c.user_hi else c.user_lo end;
  if exists (select 1 from public.blocks b where b.blocker_id = uid and b.blocked_id = v_other) then
    return query select false, 'you_blocked'::text; return;
  end if;
  if exists (select 1 from public.blocks b where b.blocker_id = v_other and b.blocked_id = uid) then
    return query select false, 'unavailable'::text; return;
  end if;
  if not exists (select 1 from public.profiles p where p.id = uid and p.over_18_confirmed) then
    return query select false, 'adult_only'::text; return;
  end if;
  return query select true, 'ok'::text;
end $$;

-- Read mark: never backwards, never past the newest position. Called from the browser client, not a Server Action (D25).
create function public.mark_conversation_read(p_conversation uuid, p_up_to_seq bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_last bigint;
  v_to bigint;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  select c.last_seq into v_last from public.conversations c
   where c.id = p_conversation and uid in (c.user_lo, c.user_hi);
  if not found then raise exception 'read_not_member: not your conversation'; end if;
  v_to := least(coalesce(p_up_to_seq, 0), v_last);
  if v_to <= 0 then return; end if;
  insert into public.conversation_reads as r (user_id, conversation_id, last_read_seq)
  values (uid, p_conversation, v_to)
  on conflict (user_id, conversation_id) do update set last_read_seq = excluded.last_read_seq
   where r.last_read_seq < excluded.last_read_seq;
end $$;

-- Block (1.8). Runs as the blocker. Lock phase first: the pair's open loans (by id), then the pair lock, then the items and queue rows
-- (by id), then the writes: queue rows first, then loans. Loans come before the pair lock because an approval takes the loan row and
-- then the shared pair lock. Known remaining cycle (rare, Postgres aborts one side after a second, the Server Action retries once):
-- a request or queue join for the very same item of the pair at the same instant.
-- loans use FOR NO KEY UPDATE like 23's share_meeting_place: a FOR UPDATE would clash with the foreign-key check of message inserts.
create function public.block_member(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_limit constant int := 1000;
  v_conv public.conversations;
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  if p_user is not null and p_user = uid then raise exception 'block_self: you cannot block yourself'; end if;
  if p_user is null or not exists (select 1 from public.profiles p where p.id = p_user) then
    raise exception 'member_not_found: that member does not exist';
  end if;
  -- lock phase, loans first: an approval holds the loan row and then asks for the pair lock, so this function must not hold the pair
  -- lock while it waits for a loan row (a local stress run found that cycle)
  perform 1 from public.loans l
   where l.status in ('requested', 'approved')
     and ((l.borrower_id = uid and l.lender_id = p_user) or (l.borrower_id = p_user and l.lender_id = uid))
   order by l.id for no key update;
  perform public._pair_lock(uid, p_user, true);
  if not exists (select 1 from public.blocks where blocker_id = uid and blocked_id = p_user)
     and (select count(*) from public.blocks where blocker_id = uid) >= v_limit then
    raise exception 'block_limit: you have blocked as many members as you can';
  end if;
  insert into public.blocks (blocker_id, blocked_id) values (uid, p_user) on conflict do nothing;

  perform 1 from public.items i
   where i.id in (select l.item_id from public.loans l
                   where l.status in ('requested', 'approved')
                     and ((l.borrower_id = uid and l.lender_id = p_user) or (l.borrower_id = p_user and l.lender_id = uid)))
      or i.id in (select q.item_id from public.queue_entries q join public.items it on it.id = q.item_id
                   where q.status in ('waiting', 'offered')
                     and ((q.user_id = p_user and it.owner_id = uid) or (q.user_id = uid and it.owner_id = p_user)))
   order by i.id for update;
  perform 1 from public.queue_entries q join public.items it on it.id = q.item_id
   where q.status in ('waiting', 'offered')
     and ((q.user_id = p_user and it.owner_id = uid) or (q.user_id = uid and it.owner_id = p_user))
   order by q.id for update of q;

  -- write phase: queue places end both ways (the offer card locks Skipped or Passed in 27), items are offered onward
  update public.queue_entries q set status = 'cancelled'
    from public.items it
   where it.id = q.item_id and q.status in ('waiting', 'offered')
     and ((q.user_id = p_user and it.owner_id = uid) or (q.user_id = uid and it.owner_id = p_user));
  -- open requests close; an accepted loan is cancelled only when the blocker is the lender; handed-off loans are untouched
  update public.loans set status = 'declined'  where lender_id = uid   and borrower_id = p_user and status = 'requested';
  update public.loans set status = 'cancelled' where borrower_id = uid and lender_id = p_user   and status = 'requested';
  update public.loans set status = 'cancelled' where lender_id = uid   and borrower_id = p_user and status = 'approved';

  -- the blocker never has to open the abuse to clear the badge (D40)
  select * into v_conv from public.conversations c
   where c.user_lo = least(uid, p_user) and c.user_hi = greatest(uid, p_user);
  if found and v_conv.last_seq > 0 then
    insert into public.conversation_reads as r (user_id, conversation_id, last_read_seq)
    select uid, c.id, c.last_seq from public.conversations c where c.id = v_conv.id
    on conflict (user_id, conversation_id) do update set last_read_seq = excluded.last_read_seq
     where r.last_read_seq < excluded.last_read_seq;
  end if;
end $$;

create function public.unblock_member(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in: sign in first'; end if;
  delete from public.blocks where blocker_id = auth.uid() and blocked_id = p_user;     -- nothing reopens
end $$;

revoke execute on function public.conversation_with(uuid), public.conversation_state(uuid),
  public.mark_conversation_read(uuid, bigint), public.block_member(uuid), public.unblock_member(uuid) from public, anon;
grant execute on function public.conversation_with(uuid), public.conversation_state(uuid),
  public.mark_conversation_read(uuid, bigint), public.block_member(uuid), public.unblock_member(uuid) to authenticated;

-- ------------------------------------------------------------------ self-check
do $check$
declare
  v text;
  n_pairs int; n_orphans int; n_conv int; n_missing int;
begin
  if exists (select 1 from public.messages where conversation_id is null or seq is null)
     or exists (select 1 from public.loans where conversation_id is null) then
    raise exception '26 self-check: a message or loan has no conversation or seq';
  end if;
  if exists (select 1 from public.conversations c
              where c.last_seq is distinct from (select coalesce(max(m.seq), 0) from public.messages m where m.conversation_id = c.id)) then
    raise exception '26 self-check: last_seq is not the maximum message seq';
  end if;
  if exists (select 1 from public.messages m join public.conversations c on c.id = m.conversation_id
              where m.sender_id is not null and m.sender_id is distinct from c.user_lo and m.sender_id is distinct from c.user_hi) then
    raise exception '26 self-check: a message sender is not a member of its conversation';
  end if;
  if exists (select 1 from public.loans l join public.conversations c on c.id = l.conversation_id
              where (l.borrower_id is not null and l.borrower_id is distinct from c.user_lo and l.borrower_id is distinct from c.user_hi)
                 or (l.lender_id   is not null and l.lender_id   is distinct from c.user_lo and l.lender_id   is distinct from c.user_hi)) then
    raise exception '26 self-check: a loan party is not a member of its conversation';
  end if;
  select count(*) into n_pairs from (select distinct least(borrower_id, lender_id), greatest(borrower_id, lender_id)
                                       from public.loans where borrower_id is not null and lender_id is not null) p;
  select count(*) into n_orphans from public.loans where borrower_id is null or lender_id is null;
  select count(*) into n_conv from public.conversations;
  if n_conv <> n_pairs + n_orphans then
    raise exception '26 self-check: % conversations but % pairs and % loans with a missing party', n_conv, n_pairs, n_orphans;
  end if;
  if exists (select 1 from public.conversations where user_lo = user_hi) then
    raise exception '26 self-check: a conversation with oneself';
  end if;
  if exists (select 1 from public.conversation_reads r join public.conversations c on c.id = r.conversation_id where r.last_read_seq > c.last_seq) then
    raise exception '26 self-check: a read mark is above last_seq';
  end if;
  -- trigger order
  select string_agg(tgname::text, ',' order by tgname) into v from pg_trigger
   where tgrelid = 'public.loans'::regclass and not tgisinternal and (tgtype & 2) <> 0 and (tgtype & 4) <> 0;
  if v <> 'loans_ack_damage,loans_before_insert,loans_conversation,loans_due_at' then
    raise exception '26 self-check: BEFORE INSERT triggers on loans are %', v;
  end if;
  select string_agg(tgname::text, ',' order by tgname) into v from pg_trigger
   where tgrelid = 'public.queue_entries'::regclass and not tgisinternal and (tgtype & 2) <> 0 and (tgtype & 4) <> 0
     and tgname in ('queue_guard', 'queue_join_guard', 'queue_limit');
  if v <> 'queue_guard,queue_join_guard,queue_limit' then
    raise exception '26 self-check: BEFORE INSERT triggers on queue_entries are %', v;
  end if;
  select string_agg(tgname::text, ',' order by tgname) into v from pg_trigger
   where tgrelid = 'public.messages'::regclass and not tgisinternal and (tgtype & 2) <> 0 and (tgtype & 4) <> 0;
  if v <> 'messages_guard,messages_rate_limit' then
    raise exception '26 self-check: BEFORE INSERT triggers on messages are %', v;
  end if;
  select string_agg(tgname::text, ',' order by tgname) into v from pg_trigger
   where tgrelid = 'public.reports'::regclass and not tgisinternal and (tgtype & 2) <> 0 and (tgtype & 4) <> 0;
  if v <> 'reports_before_insert,reports_rate_limit' then
    raise exception '26 self-check: BEFORE INSERT triggers on reports are %', v;
  end if;
  if exists (select 1 from pg_trigger where tgrelid in ('public.loans'::regclass, 'public.queue_entries'::regclass, 'public.messages'::regclass,
                                                         'public.reports'::regclass) and not tgisinternal and tgenabled <> 'O') then
    raise exception '26 self-check: a trigger is disabled';
  end if;
  -- function properties
  if exists (select 1 from pg_proc p
              where p.oid = any (array['public._actor()'::regprocedure, 'public._blocked(uuid,uuid)'::regprocedure, 'public._pair_lock(uuid,uuid,boolean)'::regprocedure,
                                       'public._next_seq(uuid)'::regprocedure, 'public._conversation_for(uuid,uuid,text,uuid)'::regprocedure,
                                       'public.loans_conversation()'::regprocedure, 'public.queue_join_guard()'::regprocedure,
                                       'public.messages_guard()'::regprocedure, 'public.reports_before_insert()'::regprocedure,
                                       'public.conversation_with(uuid)'::regprocedure, 'public.conversation_state(uuid)'::regprocedure,
                                       'public.mark_conversation_read(uuid,bigint)'::regprocedure, 'public.block_member(uuid)'::regprocedure,
                                       'public.unblock_member(uuid)'::regprocedure])
                and (not p.prosecdef or p.proconfig::text not like '%search_path%')) then
    raise exception '26 self-check: a new function is not SECURITY DEFINER with a fixed search_path';
  end if;
  if exists (select 1 from unnest(array['public._actor()', 'public._blocked(uuid,uuid)', 'public._pair_lock(uuid,uuid,boolean)', 'public._next_seq(uuid)',
                                        'public._conversation_cap()', 'public._conversation_for(uuid,uuid,text,uuid)', 'public.loans_conversation()',
                                        'public.queue_join_guard()', 'public.messages_guard()', 'public.messages_rate_limit()',
                                        'public.reports_before_insert()', 'public.reports_rate_limit()', 'public.queue_guard()',
                                        'public.loans_ack_damage()']) f
              where has_function_privilege('anon', f, 'execute') or has_function_privilege('authenticated', f, 'execute')) then
    raise exception '26 self-check: a helper or trigger function is executable by users';
  end if;
  if exists (select 1 from unnest(array['public.conversation_with(uuid)', 'public.conversation_state(uuid)', 'public.mark_conversation_read(uuid,bigint)',
                                        'public.block_member(uuid)', 'public.unblock_member(uuid)']) f
              where has_function_privilege('anon', f, 'execute') or not has_function_privilege('authenticated', f, 'execute')) then
    raise exception '26 self-check: an RPC is not executable by authenticated only';
  end if;
  -- table privileges
  if exists (select 1 from unnest(array['conversations', 'conversation_reads', 'blocks']) t
              where has_table_privilege('anon', 'public.' || t, 'select,insert,update,delete')
                 or has_table_privilege('authenticated', 'public.' || t, 'insert,update,delete')
                 or not has_table_privilege('authenticated', 'public.' || t, 'select')) then
    raise exception '26 self-check: privileges on the new tables are wrong (authenticated: select only; anon: none)';
  end if;
  if has_table_privilege('authenticated', 'public.messages', 'update') or has_table_privilege('authenticated', 'public.messages', 'delete') then
    raise exception '26 self-check: authenticated can still update or delete messages';
  end if;
  if (select count(*) from pg_indexes where schemaname = 'public' and indexname in ('reports_one_open_user_idx', 'reports_one_open_message_idx')
        and indexdef like '%reported_message_id%') <> 2 then
    raise exception '26 self-check: the report indexes do not have the new predicates';
  end if;
  if (select pg_get_expr(polqual, polrelid) from pg_policy where polrelid = 'public.queue_entries'::regclass and polname = 'queue_delete') not like '%expired%' then
    raise exception '26 self-check: queue_delete is not narrowed to expired rows';
  end if;
  select count(*) into n_missing from public.messages;
  raise notice '26: applied. % conversation(s) (% pairs, % loans with a missing party), % message(s) numbered, % read mark(s).',
    n_conv, n_pairs, n_orphans, n_missing, (select count(*) from public.conversation_reads);
end $check$;

commit;
