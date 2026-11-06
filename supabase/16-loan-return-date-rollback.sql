-- project-arcade: undo 16-loan-return-date.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars).
-- NOT executed. WARNING: dropping the columns deletes every stored return time, proposer and agreement; run it only if
-- they are not needed (the app must not read loans.due_at / due_proposed_by / due_agreed_at or call accept_return_time /
-- item_return_time after this).
begin;
do $pre$
begin
  if exists (select 1 from pg_trigger where tgname = 'loans_cards' and tgrelid = 'public.loans'::regclass and not tgisinternal) then
    raise exception 'roll back 27-loan-cards first (27-loan-cards-rollback.sql): the trigger loans_cards depends on loans.due_proposal_at, due_agreed_at and due_proposed_by';
  end if;
  if exists (select 1 from pg_trigger where tgname = 'loans_realtime_upd' and tgrelid = 'public.loans'::regclass and not tgisinternal) then
    raise exception 'roll back the realtime file first (29-realtime-conversations-rollback.sql): its trigger loans_realtime_upd depends on the due_* columns';
  end if;
end $pre$;
drop trigger if exists loans_due_at on public.loans;
drop function if exists public.loans_due_at();
drop function if exists public.accept_return_time(uuid, timestamptz);
drop function if exists public.item_return_time(uuid);
drop index if exists public.loans_due_proposed_by_idx;
alter table public.loans drop column if exists due_agreed_at;
alter table public.loans drop column if exists due_proposed_by;
alter table public.loans drop column if exists due_at;
commit;
