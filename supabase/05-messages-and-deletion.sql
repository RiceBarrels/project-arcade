-- project-arcade: in-site messages + self-service account deletion. Run after 04-hardening.sql, before 06-queue-fixes.sql.
-- NOT executed anywhere yet.
--
-- Interplay with other files:
--   04  trigger-function revokes survive `create or replace` below (CREATE OR REPLACE keeps existing grants).
--       04's reports indexes are partial "where ... is not null", so they stay valid with the ON DELETE SET NULL FKs here.
--   06  re-replaces loans_before_insert / loans_after_change / expire_stale_offers / profile_stats. 06's loans_before_insert
--       is a superset of the one here (this file only adds item_title so inserts keep working if 05 is run alone).

-- ============================================================ 1. loans must outlive their people and items
-- Account deletion removes profiles and items, but loan history is kept anonymously. So the three links on loans
-- become nullable with ON DELETE SET NULL (they were NOT NULL ... ON DELETE RESTRICT), and the item title is
-- snapshotted so a history row still says what was lent.
alter table public.loans add column item_title text;
update public.loans l set item_title = i.title from public.items i where i.id = l.item_id;
update public.loans set item_title = '(deleted item)' where item_title is null;
alter table public.loans alter column item_title set not null;

alter table public.loans alter column item_id     drop not null;
alter table public.loans alter column borrower_id drop not null;
alter table public.loans alter column lender_id   drop not null;

alter table public.loans drop constraint loans_item_id_fkey,
                         drop constraint loans_borrower_id_fkey,
                         drop constraint loans_lender_id_fkey,
                         drop constraint loans_check;   -- the unnamed borrower_id <> lender_id check
alter table public.loans
  add constraint loans_item_id_fkey     foreign key (item_id)     references public.items (id)    on delete set null,
  add constraint loans_borrower_id_fkey foreign key (borrower_id) references public.profiles (id) on delete set null,
  add constraint loans_lender_id_fkey   foreign key (lender_id)   references public.profiles (id) on delete set null,
  add constraint loans_parties_differ   check (borrower_id is null or lender_id is null or borrower_id <> lender_id);

-- Identity fields stay immutable. The one exception: a link may go to NULL, but only when the thing it pointed at no
-- longer exists (that is what ON DELETE SET NULL does). Otherwise a lender could blank out who borrowed from them.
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

-- Same as 01 plus the item_title snapshot (06 replaces this again with the queue-fairness check).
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
  new.lender_id     := it.owner_id;
  new.item_title    := it.title;
  new.damage_price  := it.damage_price;
  new.damage_waived := it.damage_waived;
  new.borrower_ack_at := now();
  new.status        := 'requested';
  new.requested_at  := now();
  return new;
end $$;

-- ============================================================ 2. reports survive deletions too
-- Reports about a deleted user/item stay as moderation evidence (otherwise deleting your account would erase every
-- report against you); the reporter's identity is dropped when the reporter deletes their account.
alter table public.reports alter column reporter_id drop not null;
alter table public.reports drop constraint reports_reporter_id_fkey,
                           drop constraint reports_reported_item_id_fkey,
                           drop constraint reports_reported_user_id_fkey,
                           drop constraint reports_one_target;
alter table public.reports
  add constraint reports_reporter_id_fkey      foreign key (reporter_id)      references public.profiles (id) on delete set null,
  add constraint reports_reported_item_id_fkey foreign key (reported_item_id) references public.items (id)    on delete set null,
  add constraint reports_reported_user_id_fkey foreign key (reported_user_id) references public.profiles (id) on delete set null,
  add constraint reports_not_both check (reported_item_id is null or reported_user_id is null);
-- "exactly one target" now only applies at insert time, so it moves into the insert policy.
drop policy reports_insert on public.reports;
create policy reports_insert on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and status = 'open'
              and ((reported_item_id is null) <> (reported_user_id is null)));

-- ============================================================ 3. messages (between the two sides of one loan)
-- Contact stays inside the site: no email is ever exposed. A loan has exactly two parties and the loans table forbids
-- borrower = lender, so "sender is a party" already means the recipient is somebody else; nobody can message themselves.
create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  loan_id    uuid not null references public.loans (id) on delete cascade,
  sender_id  uuid references public.profiles (id) on delete set null,   -- NULL = deleted account
  body       text not null check (char_length(btrim(body)) >= 1 and char_length(body) <= 2000),
  created_at timestamptz not null default now()
);
create index messages_loan_idx   on public.messages (loan_id, created_at);
create index messages_sender_idx on public.messages (sender_id) where sender_id is not null;

alter table public.messages enable row level security;

create policy messages_select on public.messages for select to authenticated
  using (exists (select 1 from public.loans l
                 where l.id = loan_id
                   and (select auth.uid()) in (l.borrower_id, l.lender_id)));

-- Messaging opens once the lender approves, and stays open after return/damage so a damage claim can be settled.
-- Both people must still exist. No update or delete policy: messages are immutable.
create policy messages_insert on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid())
              and exists (select 1 from public.loans l
                          where l.id = loan_id
                            and (select auth.uid()) in (l.borrower_id, l.lender_id)
                            and l.borrower_id is not null and l.lender_id is not null
                            and l.status in ('approved', 'handed_off', 'returned', 'damaged')));

-- ============================================================ 4. self-service account deletion
-- Flow (the app does steps 1-2, this function does 3):
--   1. Client signs in as the user and removes every file under item-photos/<uid>/ with the Storage API
--      (the user's own delete policy allows it). SQL cannot do this: Supabase blocks direct deletes from storage.objects
--      because the underlying files would be orphaned.
--   2. Client calls  rpc('delete_my_account').
--   3. The function refuses if photos remain or a loan is physically out (handed_off); otherwise it closes open
--      loans, redacts the user's messages, and deletes auth.users. The cascade then removes the profile, items,
--      queue rows (offering their items to the next person, see 06) and anonymises loans, messages and reports.
-- What survives, anonymously: loan rows (item_title, dates, damage price/note, status), the other person's side of
-- every message thread, and reports.
create function public.delete_my_account() returns void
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
revoke execute on function public.delete_my_account() from public, anon;
grant  execute on function public.delete_my_account() to authenticated;
