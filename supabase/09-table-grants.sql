-- project-arcade: tighten table privileges. Run after 08-feedback.sql, by hand in the Supabase SQL editor
-- (project-arcade, NOT huarencars). NOT executed anywhere yet.
--
-- Why: Supabase's default privileges give anon and authenticated every privilege on every new public table
-- (arwdDxtm = select, insert, update, delete, truncate, references, trigger, maintain). Row Level Security already
-- denies anon any row, and the REST API cannot run TRUNCATE, so nothing is exploitable today; this is defence in depth
-- so that a mistaken policy or a future code path cannot hand anon or users more than the app needs.
--
-- State read from the live database before writing this (2026-10-21), for profiles, items, queue_entries, loans,
-- messages, reports: anon, authenticated and service_role each hold all 8 privileges (arwdDxtm; information_schema
-- hides MAINTAIN, pg_class.relacl shows it: it exists on this Postgres 17.11 instance and has_table_privilege(..,'maintain') works). feedback (08): authenticated
-- INSERT only, anon none. service_role is left alone (the dashboard / back office needs it).
--
-- After this file:
--   anon          profiles: SELECT        items: SELECT        everything else: nothing
--   authenticated select/insert/update/delete as before, but no TRUNCATE / TRIGGER / REFERENCES / MAINTAIN
-- MAINTAIN is new in PostgreSQL 17 (VACUUM, ANALYZE, REINDEX, CLUSTER, REFRESH MATERIALIZED VIEW, LOCK): this file
-- needs Postgres 17 or newer, which project-arcade is.
-- Function EXECUTE grants and storage.objects policies (item-photos) are not touched; the check at the end proves the
-- function grants are intact and aborts (= rolls everything back) if anything is off.
-- Idempotent: REVOKE/GRANT can be repeated safely. All-or-nothing: it is one transaction and the final DO block raises
-- on any surprise, which makes the COMMIT roll back.
begin;

-- 1. anon: nothing, except read access to the public catalogue (RLS still decides which rows: items_select hides
--    hidden items, profiles_select shows the public profile directory).
revoke all on public.queue_entries, public.loans, public.messages, public.reports from anon;
revoke all on public.profiles, public.items from anon;
grant  select on public.profiles, public.items to anon;

-- 2. authenticated: keep what the app uses, drop the four privileges no client needs. (Which rows they can touch
--    remains the RLS policies' job.)
revoke truncate, trigger, references, maintain on
  public.profiles, public.items, public.queue_entries, public.loans, public.messages, public.reports
from authenticated;

-- 3. Re-assert feedback (08) so this file is the single source of truth for table privileges.
revoke all on public.feedback from anon, authenticated;
grant insert on public.feedback to authenticated;

-- Optional, off by default: stop FUTURE tables created by the postgres role from being granted to anon automatically.
-- Left commented because it changes how every later table must be set up (explicit GRANTs in each migration).
-- alter default privileges for role postgres in schema public revoke all on tables from anon;

-- 4. Self-check. Any failure raises, the transaction aborts, and nothing from this file is applied.
do $check$
declare t text;
begin
  foreach t in array array['queue_entries','loans','messages','reports','feedback'] loop
    if has_table_privilege('anon', 'public.' || t, 'select,insert,update,delete,truncate,references,trigger,maintain') then
      raise exception 'anon still has a privilege on public.%', t;
    end if;
  end loop;
  foreach t in array array['profiles','items'] loop
    if not has_table_privilege('anon', 'public.' || t, 'select')
       or has_table_privilege('anon', 'public.' || t, 'insert,update,delete,truncate,references,trigger,maintain') then
      raise exception 'anon privileges on public.% are not SELECT-only', t;
    end if;
  end loop;
  foreach t in array array['profiles','items','queue_entries','loans','messages','reports'] loop
    if has_table_privilege('authenticated', 'public.' || t, 'truncate,references,trigger,maintain')
       or not has_table_privilege('authenticated', 'public.' || t, 'select') then
      raise exception 'authenticated privileges on public.% are wrong', t;
    end if;
  end loop;
  if not has_table_privilege('authenticated', 'public.feedback', 'insert')
     or has_table_privilege('authenticated', 'public.feedback', 'select,update,delete,truncate,references,trigger,maintain') then
    raise exception 'feedback privileges are wrong';
  end if;
  -- function grants must be exactly as before
  if not (has_function_privilege('anon', 'public.item_queue_length(uuid)', 'execute')
      and has_function_privilege('authenticated', 'public.item_queue_length(uuid)', 'execute')
      and has_function_privilege('anon', 'public.profile_stats(uuid)', 'execute')
      and has_function_privilege('authenticated', 'public.profile_stats(uuid)', 'execute')
      and has_function_privilege('authenticated', 'public.delete_my_account()', 'execute')
      and has_function_privilege('authenticated', 'public.queue_position(uuid)', 'execute')) then
    raise exception 'a public function lost its EXECUTE grant';
  end if;
  if has_function_privilege('anon', 'public.delete_my_account()', 'execute')
     or has_function_privilege('anon', 'public.queue_position(uuid)', 'execute')
     or has_function_privilege('authenticated', 'public.offer_next(uuid)', 'execute')
     or has_function_privilege('authenticated', 'public.expire_stale_offers()', 'execute') then
    raise exception 'a private function became executable';
  end if;
end $check$;

commit;
