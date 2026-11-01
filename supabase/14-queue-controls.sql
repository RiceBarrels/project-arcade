-- project-arcade: queue controls. Run after 13 (any order after 06 works), by hand in the Supabase SQL editor
-- (project-arcade, NOT huarencars). NOT executed anywhere yet. Undo: 14-queue-controls-rollback.sql.
--
-- Problem (H1 in the review): an 'offered' queue row blocks everybody else (loans_before_insert only lets the person
-- holding the offer request an item that has a queue). Offers expire after 48 hours only if someone calls
-- expire_stale_offers(), which nothing does (pg_cron is not enabled), and the owner had no way to move on. One user
-- who joined a queue and never answered could lock any listing for everyone, forever.
--
-- Adds:
--   public.skip_offer(p_entry uuid)   the LISTING OWNER skips the current offer on their own item: the row becomes
--                                     'expired' (the person can join again at the back) and the next person in line
--                                     is offered at once (queue_after_change -> offer_next). Refused when the person
--                                     already claimed the offer by requesting the item (decline their request
--                                     instead). Any problem, including "not your item" and "no such row", gives the
--                                     same error offer_not_found so ids cannot be probed.
--   queue_limit trigger               at most 20 live queue entries (waiting or offered) per user.
--
-- NOT enabled here, on purpose (the user decides about extensions): automatic expiry. If wanted, enable pg_cron in the
-- dashboard (Database > Extensions), then run once:
--   select cron.schedule('expire-queue-offers', '*/15 * * * *', $cron$select public.expire_stale_offers()$cron$);
-- and to stop it:  select cron.unschedule('expire-queue-offers');
begin;

create or replace function public.skip_offer(p_entry uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  e public.queue_entries;
begin
  if uid is null then raise exception 'not signed in'; end if;

  select q.* into e
    from public.queue_entries q
    join public.items i on i.id = q.item_id
   where q.id = p_entry and q.status = 'offered' and i.owner_id = uid
   for update of q;
  if not found then raise exception 'offer_not_found'; end if;

  if exists (select 1 from public.loans
             where item_id = e.item_id and borrower_id = e.user_id and status = 'requested') then
    raise exception 'offer_already_claimed: this person already asked for the item; decline their request instead';
  end if;

  update public.queue_entries set status = 'expired' where id = e.id;     -- queue_after_change offers it onward
end $$;
revoke execute on function public.skip_offer(uuid) from public, anon;
grant  execute on function public.skip_offer(uuid) to authenticated;

create or replace function public.queue_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and (select count(*) from public.queue_entries
        where user_id = new.user_id and status in ('waiting', 'offered')) >= 20 then
    raise exception 'queue_limit_reached: you can wait in at most 20 queues at a time';
  end if;
  return new;
end $$;
drop trigger if exists queue_limit on public.queue_entries;
create trigger queue_limit before insert on public.queue_entries
  for each row execute function public.queue_limit();
revoke execute on function public.queue_limit() from public, anon, authenticated;

do $check$
begin
  if not exists (select 1 from pg_trigger where tgname = 'queue_limit' and tgrelid = 'public.queue_entries'::regclass
                 and not tgisinternal and tgenabled = 'O') then
    raise exception 'queue_limit trigger is missing or disabled';
  end if;
  if has_function_privilege('anon', 'public.skip_offer(uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.skip_offer(uuid)', 'execute')
     or has_function_privilege('authenticated', 'public.queue_limit()', 'execute') then
    raise exception 'skip_offer / queue_limit privileges are wrong';
  end if;
  -- the pieces skip_offer relies on must still be there
  if not exists (select 1 from pg_trigger where tgname = 'queue_after_change' and tgrelid = 'public.queue_entries'::regclass) then
    raise exception 'queue_after_change is missing';
  end if;
end $check$;

commit;
