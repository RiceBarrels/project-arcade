-- project-arcade: loan record integrity, request / message / report limits, damage-report friction, and a way out for
-- borrowers. Run after 12 (any order after 09 works), by hand in the Supabase SQL editor (project-arcade,
-- NOT huarencars). NOT executed anywhere yet. Undo: 13-loan-integrity-rollback.sql.
--
-- Replaces three functions with their CURRENT live bodies plus the changes below (CREATE OR REPLACE keeps the
-- existing grants): loans_before_insert (06), loans_before_update (05), delete_my_account (05). Triggers keep
-- their names, so nothing else needs touching.
--
-- loans_before_insert  new: damage_note / approved_at / handed_off_at / closed_at / updated_at cannot be pre-filled by
--                      the client; at most 10 open requests per borrower; at most 3 requests per borrower for the same
--                      item in 7 days (stops re-asking after a decline). Caps apply to signed-in users only.
-- loans_before_update  new:
--   * approved_at / handed_off_at / closed_at are server-set: a client can no longer write them while the status stays.
--   * loans.message (the borrower's request note) is fixed once sent. The only change allowed is the borrower clearing
--     it (delete_my_account does that).
--   * damage_note can only be written by the lender while the item is out (handed_off), including in the same update
--     that marks it damaged; it is locked after that.
--   * Marking a loan damaged needs a damage_note of at least 10 characters and at least 1 hour since hand-off. (Cheap
--     friction against a lender damaging a borrower's record in seconds. The real fix, a borrower confirmation of the
--     hand-off, is a separate product decision and is NOT in this file.)
--   * Approving needs the item to be available (a hidden or already lent item is refused with a clear message instead
--     of leaving an approved loan on a hidden item or hitting the one-active-loan index).
--   All of these lock rules apply to signed-in users only (auth.uid() not null); the SQL editor / service role are not
--   blocked for manual repairs (the status-transition rules were already user-only because they test auth.uid()).
-- delete_my_account    new: a BORROWER may delete the account while a hand-off is older than 30 days. Exactly:
--   the deletion is refused (loan_in_progress) while the user is the LENDER of any handed_off loan, or the BORROWER of a
--   handed_off loan whose hand-off was less than 30 days ago. A borrower whose hand-off is 30 days old or older can
--   delete; the loan row stays, its borrower becomes empty (NULL), their request note is cleared and their messages in
--   the thread are replaced by "[message removed]". The lender can still close the loan later (returned / damaged).
-- messages             new: at most 30 messages per sender per hour, 300 per loan thread.
-- reports              new: at most 10 reports per reporter per 24 hours; only one open report per reporter and target.
begin;

-- ------------------------------------------------------------------ loans: insert
create or replace function public.loans_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare it public.items;
begin
  if not exists (select 1 from public.profiles where id = new.borrower_id and over_18_confirmed) then
    raise exception 'borrower must confirm they are 18 or older';
  end if;
  select * into it from public.items where id = new.item_id;
  if not found then raise exception 'item not found'; end if;
  if it.status <> 'available' then raise exception 'item is not available'; end if;

  if exists (select 1 from public.queue_entries where item_id = new.item_id and status in ('waiting', 'offered'))
     and not exists (select 1 from public.queue_entries
                     where item_id = new.item_id and user_id = new.borrower_id and status = 'offered') then
    raise exception 'this item has a queue: join the queue and wait for your offer';
  end if;

  if auth.uid() is not null then
    if (select count(*) from public.loans where borrower_id = new.borrower_id and status = 'requested') >= 10 then
      raise exception 'too_many_open_requests: at most 10 open requests at a time';
    end if;
    if (select count(*) from public.loans
        where borrower_id = new.borrower_id and item_id = new.item_id
          and requested_at > now() - interval '7 days') >= 3 then
      raise exception 'too_many_requests_for_item: you asked for this item too often; try again later';
    end if;
  end if;

  new.lender_id     := it.owner_id;
  new.item_title    := it.title;
  new.damage_price  := it.damage_price;
  new.damage_waived := it.damage_waived;
  new.borrower_ack_at := now();
  new.status        := 'requested';
  new.requested_at  := now();
  new.approved_at   := null;
  new.handed_off_at := null;
  new.closed_at     := null;
  new.damage_note   := null;
  new.updated_at    := now();
  return new;
end $$;

-- ------------------------------------------------------------------ loans: update
create or replace function public.loans_before_update() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  item_status public.item_status;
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
     or new.item_title <> old.item_title then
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
      null;
    else
      raise exception 'illegal loan transition % -> % for this user', old.status, new.status;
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
    end if;

    if new.status = 'approved'   then new.approved_at   := now(); end if;
    if new.status = 'handed_off' then new.handed_off_at := now(); end if;
    if new.status in ('returned','damaged','declined','cancelled') then new.closed_at := now(); end if;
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
  end if;

  new.updated_at := now();
  return new;
end $$;

-- ------------------------------------------------------------------ account deletion
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;

  if exists (select 1 from storage.objects
             where bucket_id = 'item-photos' and (storage.foldername(name))[1] = uid::text) then
    raise exception 'delete_photos_first: remove your photos from item-photos/% before deleting the account', uid;
  end if;

  -- An item that is out blocks the lender always, and the borrower for 30 days after the hand-off. After that the
  -- borrower may leave; the loan stays without their name and the lender can still close it.
  if exists (select 1 from public.loans
             where status = 'handed_off'
               and (lender_id = uid
                    or (borrower_id = uid and (handed_off_at is null or handed_off_at > now() - interval '30 days')))) then
    raise exception 'loan_in_progress: finish the handover/return of items currently out before deleting the account';
  end if;

  -- Close open requests/approvals using the normal rules (lender declines a request, everything else is cancelled).
  update public.loans
     set status = case when lender_id = uid and status = 'requested'
                       then 'declined'::public.loan_status else 'cancelled'::public.loan_status end
   where status in ('requested', 'approved') and (borrower_id = uid or lender_id = uid);

  -- Personal free text written by the leaving user.
  update public.loans    set message = null           where borrower_id = uid and message is not null;
  update public.messages set body = '[message removed]' where sender_id = uid;

  -- Cascades: profiles, items, queue_entries; loans/messages/reports links go to NULL.
  delete from auth.users where id = uid;
end $$;

-- ------------------------------------------------------------------ messages: rate limit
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
drop trigger if exists messages_rate_limit on public.messages;
create trigger messages_rate_limit before insert on public.messages
  for each row execute function public.messages_rate_limit();
revoke execute on function public.messages_rate_limit() from public, anon, authenticated;

-- ------------------------------------------------------------------ reports: rate limit and no duplicate open reports
create or replace function public.reports_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and (select count(*) from public.reports
        where reporter_id = new.reporter_id and created_at > now() - interval '24 hours') >= 10 then
    raise exception 'report_rate_limited: at most 10 reports per day';
  end if;
  return new;
end $$;
drop trigger if exists reports_rate_limit on public.reports;
create trigger reports_rate_limit before insert on public.reports
  for each row execute function public.reports_rate_limit();
revoke execute on function public.reports_rate_limit() from public, anon, authenticated;

create unique index if not exists reports_one_open_item_idx on public.reports (reporter_id, reported_item_id)
  where status = 'open' and reported_item_id is not null;
create unique index if not exists reports_one_open_user_idx on public.reports (reporter_id, reported_user_id)
  where status = 'open' and reported_user_id is not null;

-- ------------------------------------------------------------------ self-check
do $check$
begin
  if (select count(*) from pg_trigger
      where tgname in ('messages_rate_limit', 'reports_rate_limit', 'loans_before_insert', 'loans_before_update')
        and not tgisinternal and tgenabled = 'O') <> 4 then
    raise exception 'a trigger is missing or disabled';
  end if;
  if pg_get_functiondef('public.loans_before_update()'::regprocedure) not like '%damage_too_soon%'
     or pg_get_functiondef('public.loans_before_insert()'::regprocedure) not like '%too_many_open_requests%'
     or pg_get_functiondef('public.delete_my_account()'::regprocedure) not like '%interval ''30 days''%' then
    raise exception 'a replaced function does not contain the new rules';
  end if;
  if exists (select 1 from unnest(array['public.loans_before_insert()', 'public.loans_before_update()',
                                        'public.messages_rate_limit()', 'public.reports_rate_limit()']) f
             where has_function_privilege('anon', f, 'execute') or has_function_privilege('authenticated', f, 'execute')) then
    raise exception 'a trigger function is executable by users';
  end if;
  if not has_function_privilege('authenticated', 'public.delete_my_account()', 'execute')
     or has_function_privilege('anon', 'public.delete_my_account()', 'execute') then
    raise exception 'delete_my_account() grants changed';
  end if;
  if (select count(*) from pg_indexes where schemaname = 'public'
        and indexname in ('reports_one_open_item_idx', 'reports_one_open_user_idx')) <> 2 then
    raise exception 'a reports index is missing';
  end if;
end $check$;

commit;
