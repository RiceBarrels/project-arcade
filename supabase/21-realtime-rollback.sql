-- project-arcade: undo 21-realtime.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed.
-- Drops the triggers, the functions, the policy on realtime.messages and the loan_reads table (the stored "last read"
-- times are lost; unread counts start again from zero if 21 is applied later). Events already in realtime.messages hold
-- ids only and age out by themselves within about 4 days. The app keeps working: no events arrive and its refetch still
-- runs; a missing my_unread() means no badge. The dashboard setting "Allow public access to channels" is not touched.
begin;
drop trigger if exists loan_reads_realtime on public.loan_reads;
drop trigger if exists queue_realtime on public.queue_entries;
drop trigger if exists loans_realtime_upd on public.loans;
drop trigger if exists loans_realtime_ins on public.loans;
drop trigger if exists messages_realtime_upd on public.messages;
drop trigger if exists messages_realtime_ins on public.messages;
drop function if exists public.loan_reads_realtime();
drop function if exists public.queue_realtime();
drop function if exists public.loans_realtime();
drop function if exists public.messages_realtime();
drop function if exists public.my_unread();
drop function if exists public.mark_loan_read(uuid);
drop function if exists public.rt_notify(uuid, text, jsonb);
drop policy if exists pa_own_topic_read on realtime.messages;
drop table if exists public.loan_reads;
do $check$
begin
  if exists (select 1 from pg_trigger where tgname in ('messages_realtime_ins', 'messages_realtime_upd', 'loans_realtime_ins',
                'loans_realtime_upd', 'queue_realtime', 'loan_reads_realtime') and not tgisinternal) then
    raise exception 'a realtime trigger is still there';
  end if;
  if to_regprocedure('public.rt_notify(uuid, text, jsonb)') is not null or to_regprocedure('public.messages_realtime()') is not null
     or to_regprocedure('public.loans_realtime()') is not null or to_regprocedure('public.queue_realtime()') is not null
     or to_regprocedure('public.loan_reads_realtime()') is not null or to_regprocedure('public.mark_loan_read(uuid)') is not null
     or to_regprocedure('public.my_unread()') is not null then
    raise exception 'a realtime function is still there';
  end if;
  if exists (select 1 from pg_policies where schemaname = 'realtime' and tablename = 'messages' and policyname = 'pa_own_topic_read') then
    raise exception 'pa_own_topic_read is still there';
  end if;
  if to_regclass('public.loan_reads') is not null then
    raise exception 'loan_reads is still there';
  end if;
end $check$;
commit;
