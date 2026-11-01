-- project-arcade: incremental hardening, run after 01-03 (already applied to project zooipndxuhziefapgfna).

-- Trigger functions must not be callable over /rest/v1/rpc. Triggers keep firing: EXECUTE is only checked
-- when the trigger is created, not when it fires.
revoke execute on function
  public.handle_new_user(),
  public.loans_after_change(),
  public.loans_before_insert(),
  public.loans_before_update(),
  public.queue_no_self()
from public, anon, authenticated;

-- Covering indexes for the reports foreign keys.
create index reports_reported_item_idx on public.reports (reported_item_id) where reported_item_id is not null;
create index reports_reported_user_idx on public.reports (reported_user_id) where reported_user_id is not null;
