-- project-arcade: queue / loan fixes from review. Run after 05-messages-and-deletion.sql. NOT executed anywhere yet.
-- Replaces: loans_before_insert, loans_after_change, expire_stale_offers, profile_stats, policy queue_update.
-- New: offer_next, queue_position, queue_guard, queue_after_change, items_after_status; reports.reason_code/details.

-- ============================================================ (a) offer_next: one place that hands an item to the next person
-- Idempotent and safe to call from anywhere. Offers the first waiting person only if the item is available, nobody
-- already holds an offer, and no loan request/approval/handover is open for it.
create function public.offer_next(p_item uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.items where id = p_item and status = 'available' for update;   -- also serialises concurrent callers
  if not found then return; end if;
  if exists (select 1 from public.queue_entries where item_id = p_item and status = 'offered') then return; end if;
  if exists (select 1 from public.loans where item_id = p_item and status in ('requested', 'approved', 'handed_off')) then return; end if;
  update public.queue_entries set status = 'offered'
   where id = (select id from public.queue_entries
               where item_id = p_item and status = 'waiting'
               order by created_at, id limit 1);
end $$;
revoke execute on function public.offer_next(uuid) from public, anon, authenticated;

-- Hard guarantee behind it: at most one offer per item.
create unique index queue_entries_one_offered on public.queue_entries (item_id) where status = 'offered';

-- Queue rows: nobody can edit their rank, owner or item; only sensible status moves are possible (this is also (e)).
create function public.queue_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();        -- rank is assigned by the server, never by the client
    return new;
  end if;
  if new.user_id <> old.user_id or new.item_id <> old.item_id or new.created_at <> old.created_at then
    raise exception 'queue_entries.user_id/item_id/created_at are immutable';
  end if;
  if new.status <> old.status and (old.status, new.status) not in (
       ('waiting','offered'), ('waiting','cancelled'), ('waiting','fulfilled'),
       ('offered','fulfilled'), ('offered','cancelled'), ('offered','expired')) then
    raise exception 'illegal queue transition % -> %', old.status, new.status;
  end if;
  return new;
end $$;
create trigger queue_guard before insert or update on public.queue_entries
  for each row execute function public.queue_guard();
revoke execute on function public.queue_guard() from public, anon, authenticated;

-- Whenever someone joins, or an offered person passes / leaves / is expired / deleted, try to offer the item onward.
create function public.queue_after_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform public.offer_next(new.item_id);
  elsif tg_op = 'UPDATE' then
    if old.status = 'offered' and new.status in ('cancelled', 'expired') then
      perform public.offer_next(new.item_id);
    end if;
  elsif old.status = 'offered' then   -- DELETE
    perform public.offer_next(old.item_id);
  end if;
  return null;
end $$;
create trigger queue_after_change after insert or update or delete on public.queue_entries
  for each row execute function public.queue_after_change();
revoke execute on function public.queue_after_change() from public, anon, authenticated;

-- An item that becomes available again (returned, relisted by its owner after damage, un-hidden) is offered onward.
create function public.items_after_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.offer_next(new.id);
  return null;
end $$;
create trigger items_after_status after update of status on public.items
  for each row when (new.status = 'available' and old.status is distinct from 'available')
  execute function public.items_after_status();
revoke execute on function public.items_after_status() from public, anon, authenticated;

-- ============================================================ (e) users can only wait or leave
-- Old policy let any row (expired/cancelled/fulfilled) be set back to 'waiting' and keep its rank.
-- Now: only live rows are editable, users may only end up waiting/cancelled, and queue_guard forbids offered->waiting
-- and every move out of a terminal status. Re-joining = a new row at the back of the line.
drop policy queue_update on public.queue_entries;
create policy queue_update on public.queue_entries for update to authenticated
  using (user_id = (select auth.uid()) and status in ('waiting', 'offered'))
  with check (user_id = (select auth.uid()) and status in ('waiting', 'cancelled'));

-- ============================================================ (d) no queue jumping + final loans_before_insert
-- If anybody is queued for the item, only the person currently holding the offer may request it. (Includes 05's
-- item_title and 01's 18+, availability and snapshot logic.)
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

-- ============================================================ (b) damaged => item hidden, not auto-relisted
-- + consume the borrower's queue row when a request is declined/cancelled, and offer onward (also fixes a hole where a
--   declined 'requested' loan left the queue row 'offered' and the item stuck).
create or replace function public.loans_after_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status in ('approved', 'handed_off') then
    update public.items set status = 'on_loan' where id = new.item_id and status = 'available';
    update public.queue_entries set status = 'fulfilled'
      where item_id = new.item_id and user_id = new.borrower_id and status in ('waiting', 'offered');
  elsif new.status = 'returned' then
    update public.items set status = 'available' where id = new.item_id and status = 'on_loan';   -- items_after_status offers it onward
  elsif new.status = 'damaged' then
    update public.items set status = 'hidden' where id = new.item_id and status = 'on_loan';      -- owner relists by hand
  elsif new.status in ('declined', 'cancelled') then
    update public.items set status = 'available' where id = new.item_id and status = 'on_loan';
    update public.queue_entries set status = 'cancelled'
      where item_id = new.item_id and user_id = new.borrower_id and status in ('waiting', 'offered');
    perform public.offer_next(new.item_id);
  end if;
  return new;
end $$;

-- ============================================================ (c) expiry never touches a claimed offer
-- "Claimed" = the offered person already has a loan in 'requested'. offer_next is called by queue_after_change when
-- an entry flips to 'expired', so this function does not call it again.
create or replace function public.expire_stale_offers() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  e record;
  n integer := 0;
begin
  for e in
    select q.id from public.queue_entries q
    where q.status = 'offered' and q.offered_at < now() - interval '48 hours'
      and not exists (select 1 from public.loans l
                      where l.item_id = q.item_id and l.borrower_id = q.user_id and l.status = 'requested')
    order by q.offered_at
    for update of q skip locked
  loop
    update public.queue_entries set status = 'expired' where id = e.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ============================================================ (f) my place in line
-- 1 = first in line (the person holding the offer, or next up). NULL = you are not in this item's queue.
create function public.queue_position(p_item uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select (select count(*)::int + 1
          from public.queue_entries o
          where o.item_id = p_item and o.status in ('waiting', 'offered')
            and (o.created_at, o.id) < (me.created_at, me.id))
  from public.queue_entries me
  where me.item_id = p_item and me.user_id = auth.uid() and me.status in ('waiting', 'offered');
$$;
revoke execute on function public.queue_position(uuid) from public, anon;
grant  execute on function public.queue_position(uuid) to authenticated;

-- ============================================================ (g) structured reports
-- `reason` (free text) stays for compatibility but is now optional; new clients send reason_code + details.
-- Existing free-text reasons are copied into details and coded 'other'.
alter table public.reports
  add column reason_code text not null default 'other'
    check (reason_code in ('spam', 'unsafe_item', 'prohibited_item', 'harassment', 'no_show', 'damage_dispute', 'scam', 'other')),
  add column details text check (char_length(details) <= 2000);
update public.reports set details = reason where details is null and reason is not null;
alter table public.reports alter column reason drop not null;
alter table public.reports add constraint reports_other_needs_text
  check (reason_code <> 'other' or nullif(btrim(coalesce(details, reason, '')), '') is not null);

-- ============================================================ (h) profile_stats gains borrowed_damaged
-- The return type changes, so the function must be dropped and recreated (grants re-applied).
drop function public.profile_stats(uuid);
create function public.profile_stats(p_user uuid)
returns table (items_listed int, loans_completed int, loans_damaged int, borrowed_returned int, borrowed_damaged int)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*)::int from public.items where owner_id = p_user and status <> 'hidden'),
    (select count(*)::int from public.loans where lender_id = p_user and status = 'returned'),
    (select count(*)::int from public.loans where lender_id = p_user and status = 'damaged'),
    (select count(*)::int from public.loans where borrower_id = p_user and status = 'returned'),
    (select count(*)::int from public.loans where borrower_id = p_user and status = 'damaged');
$$;
grant execute on function public.profile_stats(uuid) to anon, authenticated;
