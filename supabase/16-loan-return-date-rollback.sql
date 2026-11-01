-- project-arcade: undo 16-loan-return-date.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars).
-- NOT executed. WARNING: dropping the columns deletes every stored return time, proposer and agreement; run it only if
-- they are not needed (the app must not read loans.due_at / due_proposed_by / due_agreed_at or call accept_return_time /
-- item_return_time after this).
begin;
drop trigger if exists loans_due_at on public.loans;
drop function if exists public.loans_due_at();
drop function if exists public.accept_return_time(uuid, timestamptz);
drop function if exists public.item_return_time(uuid);
drop index if exists public.loans_due_proposed_by_idx;
alter table public.loans drop column if exists due_agreed_at;
alter table public.loans drop column if exists due_proposed_by;
alter table public.loans drop column if exists due_at;
commit;
