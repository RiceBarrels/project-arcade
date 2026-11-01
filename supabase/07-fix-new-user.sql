-- project-arcade: fix handle_new_user (the sign-up trigger from 01). Run after 06-queue-fixes.sql. NOT executed anywhere yet.
-- Order: 04 -> 05 -> 06 -> 07.
--
-- Bugs in the 01 version:
--   1. over_18_confirmed from sign-up was never copied, so every profile stayed false and (since loans_before_insert
--      requires 18+) every loan request would be rejected.
--   2. city from sign-up was dropped.
--   3. A missing display_name fell back to the part of the e-mail before the "@", which publishes (part of) the e-mail
--      address on a public profile. The fallback is now the constant 'Member'. profiles never stores the e-mail.
--
-- What over_18_confirmed MEANS -- read this before relying on it:
--   It is the user's own declaration ("I am 18 or older"), recorded with a timestamp, NOT age verification.
--   Sign-up metadata is chosen by the client: anyone holding the publishable key can call GoTrue (/auth/v1/signup)
--   directly with any raw_user_meta_data they like, including over_18_confirmed = true, without ever seeing the app's
--   checkbox. A signed-in user can also set it on their own profile later (profiles_update; it can be turned on but
--   never back off). So the flag proves "this person (or a script) said yes", which is the legal/record-keeping
--   purpose it serves here; it does not stop a minor who ticks the box. Do not treat it as a security boundary.
--   Only the exact JSON boolean true, or the string 'true', counts; anything else (missing, 'yes', 1, null) is false.
--   The timestamp is always written by the profiles_over_18 trigger, never taken from metadata.
--
-- The function must never raise on odd metadata, because an exception here would block the whole sign-up; every value
-- is trimmed, length-capped to the column limits (display_name 60, city 80) and falls back safely.
-- CREATE OR REPLACE keeps the grants, so 04's revoke on this function (not callable over RPC) still applies.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, display_name, city, over_18_confirmed)
  values (
    new.id,
    coalesce(left(nullif(btrim(meta ->> 'display_name'), ''), 60), 'Member'),
    left(nullif(btrim(meta ->> 'city'), ''), 80),
    coalesce(meta ->> 'over_18_confirmed' = 'true', false)
  );
  return new;
end $$;

-- ---------------------------------------------------------------- backfill for users created with the old version
-- Expected to touch 0 rows: when this was written the project had no users. It is idempotent and only fills gaps
-- (never overwrites a value the user has since set, never turns a flag off), reading the same three metadata keys.
update public.profiles p
   set display_name = coalesce(left(nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''), 60), 'Member')
  from auth.users u
 where u.id = p.id
   and p.display_name = split_part(u.email, '@', 1);          -- exactly the old e-mail-derived fallback

update public.profiles p
   set city = left(nullif(btrim(u.raw_user_meta_data ->> 'city'), ''), 80)
  from auth.users u
 where u.id = p.id
   and p.city is null
   and nullif(btrim(u.raw_user_meta_data ->> 'city'), '') is not null;

update public.profiles p
   set over_18_confirmed = true                                  -- trigger stamps over_18_confirmed_at
  from auth.users u
 where u.id = p.id
   and not p.over_18_confirmed
   and u.raw_user_meta_data ->> 'over_18_confirmed' = 'true';
