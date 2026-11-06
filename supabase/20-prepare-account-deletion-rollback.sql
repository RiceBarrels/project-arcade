-- project-arcade: undo 20-prepare-account-deletion.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars).
-- NOT executed. Drops the function only; no data changes. Anything it already did (closed loans, hidden listings) stays. The app
-- must stop calling it first (a missing function answers PGRST202; the app falls back to the old order).
begin;
do $pre$
begin
  if to_regclass('public.loan_cards') is not null then
    raise exception 'roll back 27-loan-cards first (27-loan-cards-rollback.sql): 27 replaced prepare_account_deletion() with a version that leaves the loan of a borrower who undid a hand-off alone';
  end if;
end $pre$;
drop function if exists public.prepare_account_deletion();
do $check$
begin
  if to_regprocedure('public.prepare_account_deletion()') is not null then
    raise exception 'prepare_account_deletion() is still there';
  end if;
end $check$;
commit;
