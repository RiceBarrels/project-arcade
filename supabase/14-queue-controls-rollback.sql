-- project-arcade: undo 14-queue-controls.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars).
-- NOT executed. Queue rows are untouched. If a pg_cron job was scheduled by hand, it is NOT removed here
-- (select cron.unschedule('expire-queue-offers');).
begin;
drop trigger if exists queue_limit on public.queue_entries;
drop function if exists public.queue_limit();
drop function if exists public.skip_offer(uuid);
commit;
