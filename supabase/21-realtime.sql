-- project-arcade: live updates (Supabase Realtime "Broadcast from Database") and unread counts. Run after 18 (works with
-- or without 17), by hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed anywhere yet.
-- Undo: 21-realtime-rollback.sql. Design: docs/realtime-plan.md. Ships with the realtime release, AFTER batch G
-- (APPLY-ORDER.md); the dashboard setting "Allow public access to channels" must be turned OFF by the user (APPLY-ORDER.md).
--
-- What it adds
--   * One private topic per person: "user:<uuid>". The only policy on realtime.messages (pa_own_topic_read) lets a signed-in
--     person join exactly their own topic. There is NO insert policy, so a browser cannot send broadcasts.
--   * rt_notify(): the one helper that calls realtime.send(). It skips a missing or deleted person and swallows every
--     error (a live update must never block a write).
--   * AFTER ROW triggers that send ids and states only (never message text, names, notes or the return time itself):
--       messages_realtime      event "message" (insert) / "message_changed" (body or sender changed, e.g. account deletion)
--                              payload {loan_id, message_id, sender_id}                       -> lender and borrower of the loan
--       loans_realtime_ins     event "loan", payload {loan_id, item_id, status, old_status (null), role, actor}
--       loans_realtime_upd     event "loan" when status, due_at, due_proposal_at, due_proposed_by, due_agreed_at, lender, borrower or item
--                              changed. role = the recipient's role on the loan ("lender" or "borrower"); actor = auth.uid()
--                              (null for cascades and the console)                            -> lender and borrower
--       queue_realtime         event "queue": to the waiting person {role "waiter", entry_id, item_id, status, old_status};
--                              to the item's owner only when the old or new status is "offered": {role "owner", item_id}
--       loan_reads_realtime    event "read" {loan_id}                                           -> only the reader
--   * loan_reads (loan_id, user_id, last_read_at): when each person last opened each conversation. Own rows readable, no
--     direct writes; written by mark_loan_read(). Not shown to the other person (no read receipts); deleted with the account.
--   * mark_loan_read(p_loan): the caller marks a conversation read (only if they are lender or borrower; otherwise
--     read_not_party). It does nothing, and sends no event, when there is no newer message from the other side.
--   * my_unread(): per loan, the number of messages from the OTHER side (a deleted sender counts) newer than the caller's
--     last_read_at, for the loans getMyConversations() lists (requested, approved, handed_off, returned, damaged). SECURITY
--     INVOKER: RLS limits it to the caller's own loans, messages and reads.
--   * Existing conversations that have messages start as "read now" for both people (a one-time backfill), so the badge does
--     not light up for old messages the moment this is applied.
--
-- What stays unchanged: no table is added to the supabase_realtime publication (Postgres Changes is not used); no existing
-- function or trigger is replaced. The events are part of the writing transaction: a rolled-back write sends nothing.
-- Rows in realtime.messages (ids only) are dropped by Supabase after about 3 to 4 days.
--
-- Known limits (see the plan): realtime.send() quietly drops an event when realtime.messages has no partition for today
-- (its own WarnSendingBroadcastMessage). The app refetches on reconnect, on returning to the tab and when back online, so a
-- missed event only delays an update. On the day this file was written the production table had no partition at all
-- (Realtime creates them once the service runs); the self-check below prints a notice about it.
--
-- Errors: read_not_party (mark_loan_read for a loan the caller is not part of, or an unknown loan), not_signed_in.
begin;

-- ------------------------------------------------------------------ pre-check
do $pre$
declare other text;
begin
  if to_regclass('realtime.messages') is null then
    raise exception '21 needs the realtime.messages table';
  end if;
  if to_regprocedure('realtime.send(jsonb, text, text, boolean)') is null
     or to_regprocedure('realtime.topic()') is null then
    raise exception '21 needs realtime.send(jsonb, text, text, boolean) and realtime.topic()';
  end if;
  if (select count(*) from information_schema.columns
      where table_schema = 'realtime' and table_name = 'messages'
        and column_name in ('topic', 'extension', 'payload', 'event', 'private')) <> 5 then
    raise exception 'realtime.messages does not have the columns this file expects';
  end if;
  if to_regclass('public.loans') is null or to_regclass('public.messages') is null
     or to_regclass('public.queue_entries') is null or to_regclass('public.profiles') is null then
    raise exception '21 needs the loans, messages, queue_entries and profiles tables (01-09)';
  end if;
  if (select count(*) from information_schema.columns
      where table_schema = 'public' and table_name = 'loans'
        and column_name in ('due_at', 'due_proposal_at', 'due_proposed_by', 'due_agreed_at')) <> 4 then
    raise exception '21 needs 18-return-time-stands.sql (loans.due_at, due_proposal_at, due_proposed_by, due_agreed_at)';
  end if;
  -- Permissive policies are OR-ed: a leftover "using (true)" from a tutorial would let anyone join any topic.
  select string_agg(policyname, ', ') into other
    from pg_policies where schemaname = 'realtime' and tablename = 'messages' and policyname <> 'pa_own_topic_read';
  if other is not null then
    raise exception 'realtime.messages already has other policies (%); look at them first, this file wants to be the only one', other;
  end if;
end $pre$;

-- ------------------------------------------------------------------ read tracking
create table if not exists public.loan_reads (
  loan_id      uuid not null references public.loans (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (loan_id, user_id)
);
create index if not exists loan_reads_user_idx on public.loan_reads (user_id);   -- the cascade on account deletion
alter table public.loan_reads enable row level security;
-- Supabase's default privileges give anon and authenticated everything on a new table; keep only what is needed (as 09).
revoke all on public.loan_reads from anon, authenticated;
grant select on public.loan_reads to authenticated;
drop policy if exists loan_reads_select on public.loan_reads;
create policy loan_reads_select on public.loan_reads for select to authenticated
  using (user_id = (select auth.uid()));
-- no insert / update / delete policy and no such grant: the rows are written only by mark_loan_read()
comment on table public.loan_reads is 'When each person last opened each conversation (unread counts). Own rows only; written by mark_loan_read().';

-- One-time backfill (before the triggers exist, so it sends nothing): existing conversations that have messages start as read.
insert into public.loan_reads (loan_id, user_id, last_read_at)
select l.id, p.uid, now()
  from public.loans l
  cross join lateral (values (l.lender_id), (l.borrower_id)) p (uid)
 where p.uid is not null
   and exists (select 1 from public.messages m where m.loan_id = l.id)
on conflict (loan_id, user_id) do nothing;

-- ------------------------------------------------------------------ the sender helper
create or replace function public.rt_notify(p_user uuid, p_event text, p_payload jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_user is null then return; end if;                                  -- deleted party, or an item without an owner
  if not exists (select 1 from public.profiles where id = p_user) then return; end if;   -- account already gone
  perform realtime.send(p_payload, p_event, 'user:' || p_user::text, true);                -- private topic
exception when others then
  raise warning 'rt_notify % failed: %', p_event, sqlerrm;                -- a live update must never block a write
end $$;
revoke execute on function public.rt_notify(uuid, text, jsonb) from public, anon, authenticated;

-- ------------------------------------------------------------------ triggers: messages
create or replace function public.messages_realtime() returns trigger
language plpgsql security definer set search_path = '' as $$
declare lend uuid; borr uuid; ev text;
begin
  select l.lender_id, l.borrower_id into lend, borr from public.loans l where l.id = new.loan_id;
  if not found then return null; end if;
  ev := case when tg_op = 'INSERT' then 'message' else 'message_changed' end;
  perform public.rt_notify(lend, ev, jsonb_build_object('loan_id', new.loan_id, 'message_id', new.id, 'sender_id', new.sender_id));
  perform public.rt_notify(borr, ev, jsonb_build_object('loan_id', new.loan_id, 'message_id', new.id, 'sender_id', new.sender_id));
  return null;
end $$;
revoke execute on function public.messages_realtime() from public, anon, authenticated;

drop trigger if exists messages_realtime_ins on public.messages;
create trigger messages_realtime_ins after insert on public.messages
  for each row execute function public.messages_realtime();
drop trigger if exists messages_realtime_upd on public.messages;
create trigger messages_realtime_upd after update of body, sender_id on public.messages
  for each row when (old.body is distinct from new.body or old.sender_id is distinct from new.sender_id)
  execute function public.messages_realtime();

-- ------------------------------------------------------------------ triggers: loans
create or replace function public.loans_realtime() returns trigger
language plpgsql security definer set search_path = '' as $$
declare old_s text;
begin
  old_s := null;
  if tg_op = 'UPDATE' then old_s := old.status::text; end if;
  perform public.rt_notify(new.lender_id, 'loan', jsonb_build_object(
    'loan_id', new.id, 'item_id', new.item_id, 'status', new.status::text, 'old_status', old_s,
    'role', 'lender', 'actor', auth.uid()));
  perform public.rt_notify(new.borrower_id, 'loan', jsonb_build_object(
    'loan_id', new.id, 'item_id', new.item_id, 'status', new.status::text, 'old_status', old_s,
    'role', 'borrower', 'actor', auth.uid()));
  return null;
end $$;
revoke execute on function public.loans_realtime() from public, anon, authenticated;

drop trigger if exists loans_realtime_ins on public.loans;
create trigger loans_realtime_ins after insert on public.loans
  for each row execute function public.loans_realtime();
drop trigger if exists loans_realtime_upd on public.loans;
create trigger loans_realtime_upd after update on public.loans
  for each row when (old.status is distinct from new.status
                     or old.due_at is distinct from new.due_at
                     or old.due_proposal_at is distinct from new.due_proposal_at
                     or old.due_proposed_by is distinct from new.due_proposed_by
                     or old.due_agreed_at is distinct from new.due_agreed_at
                     or old.lender_id is distinct from new.lender_id
                     or old.borrower_id is distinct from new.borrower_id
                     or old.item_id is distinct from new.item_id)
  execute function public.loans_realtime();

-- ------------------------------------------------------------------ triggers: queue
create or replace function public.queue_realtime() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r public.queue_entries; old_s text; new_s text; owner uuid;
begin
  if tg_op = 'DELETE' then
    r := old; old_s := old.status::text; new_s := old.status::text;
  elsif tg_op = 'UPDATE' then
    if old.status = new.status then return null; end if;
    r := new; old_s := old.status::text; new_s := new.status::text;
  else
    r := new; old_s := null; new_s := new.status::text;
  end if;
  perform public.rt_notify(r.user_id, 'queue', jsonb_build_object(
    'role', 'waiter', 'entry_id', r.id, 'item_id', r.item_id, 'status', new_s, 'old_status', old_s));
  if new_s = 'offered' or old_s = 'offered' then
    select i.owner_id into owner from public.items i where i.id = r.item_id;   -- null while the item itself is being deleted
    perform public.rt_notify(owner, 'queue', jsonb_build_object('role', 'owner', 'item_id', r.item_id));
  end if;
  return null;
end $$;
revoke execute on function public.queue_realtime() from public, anon, authenticated;

drop trigger if exists queue_realtime on public.queue_entries;
create trigger queue_realtime after insert or update of status or delete on public.queue_entries
  for each row execute function public.queue_realtime();

-- ------------------------------------------------------------------ triggers: loan_reads (keeps the reader's own tabs in step)
create or replace function public.loan_reads_realtime() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.rt_notify(new.user_id, 'read', jsonb_build_object('loan_id', new.loan_id));
  return null;
end $$;
revoke execute on function public.loan_reads_realtime() from public, anon, authenticated;

drop trigger if exists loan_reads_realtime on public.loan_reads;
create trigger loan_reads_realtime after insert or update on public.loan_reads
  for each row execute function public.loan_reads_realtime();

-- ------------------------------------------------------------------ mark a conversation read
create or replace function public.mark_loan_read(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_signed_in: sign in first'; end if;
  if not exists (select 1 from public.loans l where l.id = p_loan and uid in (l.lender_id, l.borrower_id)) then
    raise exception 'read_not_party: not a party of this loan';
  end if;
  insert into public.loan_reads as r (loan_id, user_id, last_read_at) values (p_loan, uid, now())
  on conflict (loan_id, user_id) do update set last_read_at = excluded.last_read_at
    where exists (select 1 from public.messages m
                  where m.loan_id = p_loan and m.sender_id is distinct from uid and m.created_at > r.last_read_at);
end $$;
revoke execute on function public.mark_loan_read(uuid) from public, anon;
grant  execute on function public.mark_loan_read(uuid) to authenticated;

-- ------------------------------------------------------------------ unread counts (only ever the caller's own)
-- The status list has to match getMyConversations() (lib/data/me.ts): a cancelled or declined loan with unread messages
-- would show a badge that points at nothing.
create or replace function public.my_unread() returns table (loan_id uuid, unread integer)
language sql stable security invoker set search_path = '' as $$
  select m.loan_id, count(*)::int
    from public.loans l
    join public.messages m on m.loan_id = l.id
    left join public.loan_reads r on r.loan_id = l.id and r.user_id = (select auth.uid())
   where (l.lender_id = (select auth.uid()) or l.borrower_id = (select auth.uid()))
     and l.status in ('requested', 'approved', 'handed_off', 'returned', 'damaged')
     and m.sender_id is distinct from (select auth.uid())            -- own messages never count; a deleted sender (NULL) does
     and m.created_at > coalesce(r.last_read_at, '-infinity'::timestamptz)
   group by m.loan_id
$$;
revoke execute on function public.my_unread() from public, anon;
grant  execute on function public.my_unread() to authenticated;

-- ------------------------------------------------------------------ who may join which topic: the only policy on realtime.messages
drop policy if exists pa_own_topic_read on realtime.messages;
create policy pa_own_topic_read on realtime.messages for select to authenticated
  using (realtime.messages.extension = 'broadcast'
         and (select realtime.topic()) = 'user:' || (select auth.uid())::text);

-- ------------------------------------------------------------------ self-check
do $check$
declare n int; f text; parts int;
begin
  -- triggers: name, table, enabled
  for f, n in
    select x.t, 1 from (values
      ('messages_realtime_ins|public.messages'), ('messages_realtime_upd|public.messages'),
      ('loans_realtime_ins|public.loans'), ('loans_realtime_upd|public.loans'),
      ('queue_realtime|public.queue_entries'), ('loan_reads_realtime|public.loan_reads')) x (t)
  loop
    if not exists (select 1 from pg_trigger
                   where tgname = split_part(f, '|', 1) and tgrelid = split_part(f, '|', 2)::regclass
                     and not tgisinternal and tgenabled = 'O') then
      raise exception 'trigger % is missing or disabled', f;
    end if;
  end loop;
  -- functions: security definer + fixed search_path; nobody can execute the helper and the trigger functions
  foreach f in array array['public.rt_notify(uuid, text, jsonb)', 'public.messages_realtime()', 'public.loans_realtime()',
                           'public.queue_realtime()', 'public.loan_reads_realtime()', 'public.mark_loan_read(uuid)']
  loop
    if not (select prosecdef from pg_proc where oid = f::regprocedure)
       or (select proconfig::text from pg_proc where oid = f::regprocedure) not like '%search_path%' then
      raise exception '% must be SECURITY DEFINER with a fixed search_path', f;
    end if;
  end loop;
  foreach f in array array['public.rt_notify(uuid, text, jsonb)', 'public.messages_realtime()', 'public.loans_realtime()',
                           'public.queue_realtime()', 'public.loan_reads_realtime()']
  loop
    if has_function_privilege('anon', f::regprocedure, 'execute') or has_function_privilege('authenticated', f::regprocedure, 'execute') then
      raise exception '% is executable by users', f;
    end if;
  end loop;
  if pg_get_functiondef('public.rt_notify(uuid, text, jsonb)'::regprocedure) not ilike '%exception when others%'
     or pg_get_functiondef('public.rt_notify(uuid, text, jsonb)'::regprocedure) not like '%realtime.send%' then
    raise exception 'rt_notify() does not have the realtime.send call or the error guard';
  end if;
  foreach f in array array['public.messages_realtime()', 'public.loans_realtime()', 'public.queue_realtime()', 'public.loan_reads_realtime()']
  loop
    if pg_get_functiondef(f::regprocedure) not like '%rt_notify%' or pg_get_functiondef(f::regprocedure) like '%realtime.send%' then
      raise exception '% must send only through rt_notify()', f;
    end if;
  end loop;
  if has_function_privilege('anon', 'public.mark_loan_read(uuid)', 'execute') or has_function_privilege('anon', 'public.my_unread()', 'execute')
     or not has_function_privilege('authenticated', 'public.mark_loan_read(uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.my_unread()', 'execute') then
    raise exception 'mark_loan_read / my_unread must be executable by authenticated only';
  end if;
  if (select prosecdef from pg_proc where oid = 'public.my_unread()'::regprocedure) then
    raise exception 'my_unread must be SECURITY INVOKER';
  end if;
  -- loan_reads: RLS on, anon nothing, authenticated select only
  if not exists (select 1 from pg_class where oid = 'public.loan_reads'::regclass and relrowsecurity) then
    raise exception 'row level security is off on loan_reads';
  end if;
  if has_table_privilege('anon', 'public.loan_reads', 'select,insert,update,delete')
     or not has_table_privilege('authenticated', 'public.loan_reads', 'select')
     or has_table_privilege('authenticated', 'public.loan_reads', 'insert,update,delete,truncate,references,trigger') then
    raise exception 'loan_reads privileges are wrong (anon: none; authenticated: select only)';
  end if;
  -- realtime.messages: exactly one policy, a select policy for authenticated, none for insert / update / delete
  select count(*) into n from pg_policies where schemaname = 'realtime' and tablename = 'messages';
  if n <> 1 or not exists (select 1 from pg_policies where schemaname = 'realtime' and tablename = 'messages'
                           and policyname = 'pa_own_topic_read' and cmd = 'SELECT' and roles = array['authenticated']::name[]) then
    raise exception 'pa_own_topic_read must be the only policy on realtime.messages, a select policy for authenticated (found % policies)', n;
  end if;
  if not exists (select 1 from pg_class where oid = 'realtime.messages'::regclass and relrowsecurity) then
    raise exception 'row level security is off on realtime.messages';
  end if;
  select count(*) into parts from pg_inherits where inhparent = 'realtime.messages'::regclass;
  if parts = 0 then
    raise notice '21: realtime.messages has no partition yet, so events are dropped until Realtime creates today''s partition (it does once the service is used). Nothing is wrong with this file.';
  end if;
  select count(*) into n from public.loan_reads;
  raise notice '21: applied. loan_reads backfilled with % row(s). Now turn OFF "Allow public access to channels" in the dashboard (Realtime settings).', n;
end $check$;

commit;
