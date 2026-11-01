-- project-arcade: "Send feedback" inbox. Run after 07-fix-new-user.sql. NOT executed anywhere yet.
-- Columns match the app code: user_id, kind, message, reply_contact, page_path, user_agent.
--
-- Access model: signed-in users can INSERT their own feedback and nothing else (no read, update or delete, no
-- anonymous access). Triage happens in the dashboard / with the service role, which bypasses RLS.
-- Privacy: reply_contact is optional free text the sender chooses to leave (e-mail, handle...). When the sender deletes
-- their account user_id becomes NULL (ON DELETE SET NULL, the text of the feedback is kept) and reply_contact is wiped
-- by the trigger below, so a deleted person leaves no contact detail behind.
-- Rate limiting: at most 5 items per user per hour, enforced in a trigger. This only slows one account down; accounts are
-- cheap to create, so it is NOT spam protection on its own (add a captcha / BotID on the form if abuse shows up).
create table public.feedback (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references public.profiles (id) on delete set null,
  kind          text not null check (kind in ('bug', 'idea', 'other')),
  message       text not null check (char_length(btrim(message)) >= 1 and char_length(message) <= 4000),
  reply_contact text check (char_length(reply_contact) <= 200),
  page_path     text check (char_length(page_path) <= 300),
  user_agent    text check (char_length(user_agent) <= 160),
  status        text not null default 'new' check (status in ('new', 'read', 'done', 'dismissed')),
  created_at    timestamptz not null default now()
);
create index feedback_user_idx   on public.feedback (user_id, created_at desc) where user_id is not null;
create index feedback_status_idx on public.feedback (status, created_at desc);

alter table public.feedback enable row level security;
create policy feedback_insert on public.feedback for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'new');
-- deliberately no select / update / delete policy

-- Defence in depth on top of RLS: users can only ever INSERT.
revoke all on public.feedback from anon, authenticated;
grant insert on public.feedback to authenticated;

create function public.feedback_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.feedback
      where user_id = new.user_id and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'feedback_rate_limited: please wait before sending more feedback';
  end if;
  return new;
end $$;
create trigger feedback_rate_limit before insert on public.feedback
  for each row execute function public.feedback_rate_limit();
revoke execute on function public.feedback_rate_limit() from public, anon, authenticated;

-- Fires for the ON DELETE SET NULL update when the sender's account is deleted.
create function public.feedback_forget_sender() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.user_id is not null and new.user_id is null then
    new.reply_contact := null;
  end if;
  return new;
end $$;
create trigger feedback_forget_sender before update on public.feedback
  for each row execute function public.feedback_forget_sender();
revoke execute on function public.feedback_forget_sender() from public, anon, authenticated;
