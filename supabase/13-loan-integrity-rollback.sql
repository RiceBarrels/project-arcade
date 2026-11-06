-- project-arcade: undo 13-loan-integrity.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars).
-- NOT executed. Restores loans_before_insert (06), loans_before_update (05) and delete_my_account (05) to the bodies
-- that were live before 13, and removes the message / report limits. Data is untouched.
begin;

do $pre$
begin
  if to_regclass('public.conversations') is not null then
    raise exception 'roll back 26-conversations first (26-conversations-rollback.sql): 26 replaced messages_rate_limit, reports_rate_limit and the report indexes, and loans_before_update here would drop the return-mark rules 27 added';
  end if;
end $pre$;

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

  new.lender_id     := it.owner_id;
  new.item_title    := it.title;
  new.damage_price  := it.damage_price;
  new.damage_waived := it.damage_waived;
  new.borrower_ack_at := now();
  new.status        := 'requested';
  new.requested_at  := now();
  return new;
end $$;

create or replace function public.loans_before_update() returns trigger
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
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

    if new.status = 'approved'   then new.approved_at   := now(); end if;
    if new.status = 'handed_off' then new.handed_off_at := now(); end if;
    if new.status in ('returned','damaged','declined','cancelled') then new.closed_at := now(); end if;
  end if;

  if new.damage_note is distinct from old.damage_note and uid <> old.lender_id then
    raise exception 'only the lender can set damage_note';
  end if;

  new.updated_at := now();
  return new;
end $$;

create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;

  if exists (select 1 from storage.objects
             where bucket_id = 'item-photos' and (storage.foldername(name))[1] = uid::text) then
    raise exception 'delete_photos_first: remove your photos from item-photos/% before deleting the account', uid;
  end if;

  if exists (select 1 from public.loans
             where status = 'handed_off' and (borrower_id = uid or lender_id = uid)) then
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

drop trigger if exists messages_rate_limit on public.messages;
drop trigger if exists reports_rate_limit on public.reports;
drop function if exists public.messages_rate_limit();
drop function if exists public.reports_rate_limit();
drop index if exists public.reports_one_open_item_idx;
drop index if exists public.reports_one_open_user_idx;

commit;
