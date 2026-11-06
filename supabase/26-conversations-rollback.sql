-- project-arcade: undo 26-conversations.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed.
-- Roll the CODE back first (Vercel instant rollback to G): the G code reads loan_id only. REFUSES while 27 is applied (roll back 27 first).
-- It also refuses while two open reports by one reporter name the same person: the old one-open-report-per-person index could not be
-- rebuilt. A moderator closes one of them first (the query is in the error text).
-- Restores: the 13 message limit (30 an hour, 300 a thread), the 17 / 06 / 13 trigger bodies, the 02 queue_delete policy, the 05
-- reports_insert policy, the original reports index, and update / delete on messages for authenticated (09).
-- Drops: the triggers loans_conversation, queue_join_guard, messages_guard, reports_before_insert, the RPCs and helpers, the columns
-- messages.conversation_id / client_id / seq, loans.conversation_id, reports.reported_message_id / message_snapshot (the reports
-- stay; the file prints how many had a message), and conversations and conversation_reads.
-- The blocks table is NOT dropped: it is renamed to blocks_rollback_backup (no access for anyone), and 26's re-apply restores from it.
begin;

set local lock_timeout = '5s';
set local statement_timeout = '120s';
lock table public.profiles, public.items, public.queue_entries in share row exclusive mode;
lock table public.loans, public.messages, public.reports in access exclusive mode;

do $pre$
begin
  if to_regclass('public.conversations') is null then
    raise exception '26 rollback: 26 is not applied (conversations is missing)';
  end if;
  if to_regclass('public.loan_cards') is not null then
    raise exception '26 rollback stops: 27 is applied. Roll back 27-loan-cards first';
  end if;
  if to_regclass('public.blocks_rollback_backup') is not null then
    raise exception '26 rollback stops: blocks_rollback_backup already exists (an earlier rollback). Look at it, then drop or rename it by hand';
  end if;
  if exists (select 1 from public.reports where status = 'open' and reported_user_id is not null
              group by reporter_id, reported_user_id having count(*) > 1) then
    raise exception '26 rollback stops: a reporter has two open reports about the same person. Find them with: select reporter_id, reported_user_id, count(*) from public.reports where status = ''open'' and reported_user_id is not null group by 1, 2 having count(*) > 1; then close one';
  end if;
  raise notice '26 rollback: % conversation(s), % block(s) kept in blocks_rollback_backup, % report(s) lose their message link',
    (select count(*) from public.conversations), (select count(*) from public.blocks),
    (select count(*) from public.reports where reported_message_id is not null);
end $pre$;

-- triggers and functions
drop trigger loans_conversation on public.loans;
drop trigger queue_join_guard on public.queue_entries;
drop trigger messages_guard on public.messages;
drop trigger reports_before_insert on public.reports;
drop function public.loans_conversation();
drop function public.queue_join_guard();
drop function public.messages_guard();
drop function public.reports_before_insert();
drop function public.conversation_with(uuid);
drop function public.conversation_state(uuid);
drop function public.mark_conversation_read(uuid, bigint);
drop function public.block_member(uuid);
drop function public.unblock_member(uuid);

-- the bodies from before 26
create or replace function public.messages_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    if (select count(*) from public.messages
        where sender_id = new.sender_id and created_at > now() - interval '1 hour') >= 30 then
      raise exception 'message_rate_limited: at most 30 messages per hour';
    end if;
    if (select count(*) from public.messages where loan_id = new.loan_id) >= 300 then
      raise exception 'thread_full: this conversation has reached its limit';
    end if;
  end if;
  return new;
end $$;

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

create or replace function public.queue_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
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
  if auth.uid() is not null and (select count(*) from public.reports
        where reporter_id = new.reporter_id and created_at > now() - interval '24 hours') >= 10 then
    raise exception 'report_rate_limited: at most 10 reports per day';
  end if;
  return new;
end $$;

drop policy queue_delete on public.queue_entries;
create policy queue_delete on public.queue_entries for delete to authenticated
  using (user_id = (select auth.uid()));
drop policy reports_insert on public.reports;
create policy reports_insert on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and status = 'open'
              and ((reported_item_id is null) <> (reported_user_id is null)));
grant update, delete on public.messages to authenticated;

-- reports back to the 13 index
drop index public.reports_one_open_message_idx;
drop index public.reports_one_open_user_idx;
alter table public.reports drop column reported_message_id;
alter table public.reports drop column message_snapshot;
create unique index reports_one_open_user_idx on public.reports (reporter_id, reported_user_id)
  where status = 'open' and reported_user_id is not null;

-- blocks are kept (D38); the names of the primary key and the index go with the old name so a re-apply can create new ones
drop policy blocks_select on public.blocks;
alter table public.blocks rename to blocks_rollback_backup;
alter index public.blocks_pkey rename to blocks_rollback_backup_pkey;
alter index public.blocks_blocked_idx rename to blocks_rollback_backup_blocked_idx;
revoke all on public.blocks_rollback_backup from public, anon, authenticated;
comment on table public.blocks_rollback_backup is 'Blocks kept by 26-conversations-rollback.sql. 26-conversations.sql restores them (for members that still exist) and drops this table.';

-- columns and tables
alter table public.messages drop column conversation_id;      -- drops messages_client_once's siblings and the conversation indexes with it
alter table public.messages drop column client_id;
alter table public.messages drop column seq;
drop index if exists public.messages_sender_time_idx;
alter table public.loans drop column conversation_id;
drop table public.conversation_reads;
drop table public.conversations;
drop function public._conversation_for(uuid, uuid, text, uuid);
drop function public._conversation_cap();
drop function public._next_seq(uuid);
drop function public._pair_lock(uuid, uuid, boolean);
drop function public._blocked(uuid, uuid);
drop function public._actor();

do $check$
begin
  if to_regclass('public.conversations') is not null
     or exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'messages' and column_name in ('conversation_id', 'client_id', 'seq'))
     or exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'loans' and column_name = 'conversation_id') then
    raise exception '26 rollback self-check: a table or column is still there';
  end if;
  if pg_get_functiondef('public.messages_rate_limit()'::regprocedure) not like '%thread_full%'
     or pg_get_functiondef('public.queue_guard()'::regprocedure) like '%row-level security%'
     or pg_get_functiondef('public.loans_ack_damage()'::regprocedure) like '%row-level security%'
     or pg_get_functiondef('public.reports_rate_limit()'::regprocedure) like '%reporter_id is distinct from%' then
    raise exception '26 rollback self-check: a restored function is wrong';
  end if;
  if not has_table_privilege('authenticated', 'public.messages', 'update') then
    raise exception '26 rollback self-check: authenticated lost update on messages';
  end if;
  if exists (select 1 from unnest(array['public.messages_rate_limit()', 'public.queue_guard()', 'public.loans_ack_damage()', 'public.reports_rate_limit()']) fnx
              where has_function_privilege('anon', fnx, 'execute') or has_function_privilege('authenticated', fnx, 'execute')) then
    raise exception '26 rollback self-check: a restored trigger function is executable by users';
  end if;
  raise notice '26 rollback: done. The blocks are in blocks_rollback_backup.';
end $check$;

commit;
