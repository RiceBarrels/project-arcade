-- project-arcade: prepare_account_deletion(), the safe first step of deleting an account. Needs 13 (delete_my_account with
-- loan_in_progress). Run by hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed anywhere yet.
-- Undo: 20-prepare-account-deletion-rollback.sql. Ships before batch G (APPLY-ORDER.md); nothing changes for the code that
-- is live, because nothing calls the function yet.
--
-- Problem: the app deletes an account in steps: remove the photos from Storage (SQL cannot do that), then rpc delete_my_account.
-- Between them a listing could still be public: a user cannot hide an item that is on_loan (items_guard, 11: an item with an
-- approved or handed_off loan cannot leave on_loan), and if the last RPC then fails (loan_in_progress, a network error), the
-- listing stays public with its photos already gone.
--
-- prepare_account_deletion() returns void, authenticated only, the caller only (auth.uid()). SECURITY DEFINER, search_path ''.
-- In ONE transaction (all or nothing):
--   1. The same refusal as delete_my_account: loan_in_progress while the caller is the LENDER of any handed_off loan, or the
--      BORROWER of a handed_off loan whose hand-off is less than 30 days old (or has no hand-off time). Nothing is changed then.
--   2. Hides every listing of the caller that can be hidden now (no approved or handed_off loan on it). offer_next ignores a
--      hidden item, so closing a request in step 3 (for example one that came from a queue offer) cannot offer the item to the
--      next person in the queue.
--   3. Closes the caller's requested and approved loans exactly as delete_my_account does (as lender a requested loan becomes
--      declined, every other one cancelled). The loan triggers then put an item with an approved loan back from on_loan to
--      available and offer it onward, as for any cancellation (this one offer cannot be avoided, see step 5).
--   4. Hides the remaining listings. After step 3 no item of the caller has an open loan (step 1 excluded handed_off), so
--      items_guard allows it.
--   5. Ends every queue offer that is still open on a listing of the caller (offered -> expired). Nothing in 06/11/14 withdraws an
--      offer when an item is hidden, and delete_my_account never needed to, because it deletes the item (and the queue rows) in
--      the same transaction. Here the transaction ends with the account still there. A person with an open offer on such an item
--      would see "your turn", get "item is not available" when claiming, and the queue of the item would be stuck for good
--      (no pg_cron). The only legal move out of 'offered' besides fulfilled and cancelled is 'expired' (queue_guard, 06 forbids
--      offered -> waiting), so that person loses the place and can join again at the back of the line; everyone who was only
--      waiting keeps the place. queue_after_change then calls offer_next, which stops because the item is hidden.
-- Idempotent: a second call finds nothing to close, hide or expire. Calling it does not delete anything: the account, hidden listings and
-- their photos stay until delete_my_account. Other people are only touched through the loans the caller is part of.
--
-- App order (docs, 1号): loanBlock pre-check (only to explain early) -> prepare_account_deletion() -> remove the photos from
-- Storage -> delete_my_account(). If anything after the first call fails, the account is still there, the listings are hidden
-- and the open requests are closed; running the sequence again is safe.
--
-- Errors: loan_in_progress (same text as delete_my_account), not signed in.
-- Known duplication: step 1 and 2 repeat the logic of delete_my_account (13). The behaviour test runs both on the same cases
-- and compares the loan outcomes.
begin;

do $pre$
begin
  if to_regprocedure('public.delete_my_account()') is null
     or pg_get_functiondef('public.delete_my_account()'::regprocedure) not like '%loan_in_progress%' then
    raise exception '20 needs delete_my_account() with loan_in_progress (13-loan-integrity.sql)';
  end if;
  if to_regclass('public.loans') is null or to_regclass('public.items') is null then
    raise exception '20 needs the loans and items tables (01-09)';
  end if;
end $pre$;

create or replace function public.prepare_account_deletion() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;

  -- same rule as delete_my_account: an item that is out blocks the lender always, and the borrower for 30 days after the hand-off
  if exists (select 1 from public.loans
             where status = 'handed_off'
               and (lender_id = uid
                    or (borrower_id = uid and (handed_off_at is null or handed_off_at > now() - interval '30 days')))) then
    raise exception 'loan_in_progress: finish the handover/return of items currently out before deleting the account';
  end if;

  -- hide what can be hidden now: offer_next ignores hidden items, so closing a request below cannot start a new offer on them
  update public.items i set status = 'hidden'
   where i.owner_id = uid and i.status <> 'hidden'
     and not exists (select 1 from public.loans l where l.item_id = i.id and l.status in ('approved', 'handed_off'));

  -- same closing as delete_my_account (lender declines a request, everything else is cancelled)
  update public.loans
     set status = case when lender_id = uid and status = 'requested'
                       then 'declined'::public.loan_status else 'cancelled'::public.loan_status end
   where status in ('requested', 'approved') and (borrower_id = uid or lender_id = uid);

  -- the rest (items that had an approved loan are available again for a moment): nothing of the caller is public any more
  update public.items set status = 'hidden' where owner_id = uid and status <> 'hidden';

  -- end the offers still open on the caller's listings (see the header)
  update public.queue_entries set status = 'expired'
   where status = 'offered' and item_id in (select id from public.items where owner_id = uid);
end $$;
revoke execute on function public.prepare_account_deletion() from public, anon;
grant execute on function public.prepare_account_deletion() to authenticated;

-- ------------------------------------------------------------------ self-check
do $check$
begin
  if not (select prosecdef from pg_proc where oid = 'public.prepare_account_deletion()'::regprocedure)
     or (select proconfig::text from pg_proc where oid = 'public.prepare_account_deletion()'::regprocedure) not like '%search_path%' then
    raise exception 'prepare_account_deletion() must be SECURITY DEFINER with a fixed search_path';
  end if;
  if has_function_privilege('anon', 'public.prepare_account_deletion()', 'execute')
     or not has_function_privilege('authenticated', 'public.prepare_account_deletion()', 'execute') then
    raise exception 'prepare_account_deletion() must be executable by authenticated only';
  end if;
  if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
              where p.oid = 'public.prepare_account_deletion()'::regprocedure and a.grantee = 0) then
    raise exception 'prepare_account_deletion() is executable by PUBLIC';
  end if;
  if pg_get_functiondef('public.prepare_account_deletion()'::regprocedure) not like '%loan_in_progress%'
     or pg_get_functiondef('public.prepare_account_deletion()'::regprocedure) not like '%declined%'
     or pg_get_functiondef('public.prepare_account_deletion()'::regprocedure) not like '%expired%' then
    raise exception 'prepare_account_deletion() does not contain the rules';
  end if;
  raise notice '20: applied. The app can call prepare_account_deletion() before removing photos.';
end $check$;

commit;
