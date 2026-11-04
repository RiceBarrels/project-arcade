# Real-time updates: plan

Status: design only (4号, 2026-10-31). Nothing here is applied or built yet. The database part is for 3号 (a new
`supabase/21-realtime.sql` with a rollback file), the app part for 1号. Production SQL only when the user says so.
Release: realtime ships in its own batch, after batch G (user decision, 2026-10-31).

User decisions (2026-10-31):

- The badge counts unread messages only.
- Each conversation in the `/messages` list shows its own unread dot.
- The badge goes on the new Messages tab that 1号's nav change adds.
- Realtime ships in its own batch after batch G.

Scope (chosen by the user):

1. New messages appear live in `/messages/<loanId>`.
2. The loan card updates live when the other person acts (approve, decline, cancel, return-time proposal or
   acceptance, hand-off, return, damage), and its buttons follow.
3. Lists update live: the `/messages` inbox, incoming requests, my requests, and queue "your turn" offers.
4. A live unread count on the bottom bar. This needs read tracking, which does not exist yet.

Sources checked on 2026-10-31 (current docs, not memory): Supabase Realtime guides (Broadcast, Authorization,
Postgres Changes, Limits, Settings, Concepts, Getting Started), the pricing pages for Realtime Messages and Peak
Connections, the changelog (breaking change 2026-07-14: the `realtime` schema is locked against changes except RLS
policies on `realtime.messages`), and the KB articles on heartbeats, silent disconnects in background tabs, and
`WarnSendingBroadcastMessage`. Installed code read: `@supabase/supabase-js` 2.118.0, `@supabase/realtime-js`
2.118.0, `@supabase/ssr` 0.12.7, and `node_modules/next/dist/docs` (router.refresh, refresh, Client Cache,
"Preserving UI state" with Activity). Production metadata (read-only): `realtime.messages` exists with RLS on and 0
rows; `pg_cron` is not installed.

---

## (a) Decision: Broadcast from Database, one private topic per person, ids-only events

**Use Broadcast from Database.** Triggers on `messages`, `loans`, `queue_entries` and the new `loan_reads` call
`realtime.send(...)`. Each event goes to the private topic `user:<uuid>` of each person it concerns. An RLS policy on
`realtime.messages` lets a signed-in person join only their own topic. Clients never send broadcasts; there is no
insert policy, so they cannot.

**Payloads carry ids and statuses only.** There is no message text, no names, no notes. On an event the browser
reads the row again through the normal RLS-protected REST queries, or calls `router.refresh()`.

### Why not Postgres Changes

| | Broadcast from Database (chosen) | Postgres Changes |
|---|---|---|
| Who receives | Decided in SQL: the trigger sends to the lender's and borrower's topics only, and queue offers to the waiting person only. | Decided per event by RLS on each table. That needs one subscription per table and filter. |
| The `/messages` inbox ("a message in any of my loans") | One topic per person carries everything. | Can't filter on "loans I'm a party of". It needs an unfiltered `messages` subscription with a per-subscriber RLS check on every insert, which is the documented bottleneck ("throughput scales with the number of subscribers"). |
| DELETE events | Not used. | "RLS policies are not applied to DELETE statements." Queue rows are deleted (leave, account deletion, item deletion), so their delete events would reach every subscriber of the table. |
| Subscriptions per open tab | 1 channel. | About 4 (messages, loans as lender, loans as borrower, queue). |
| Supabase's own guidance | "Broadcast: most use cases"; "Postgres Changes: quick testing and development, low amount of connected users ... consider migrating to Broadcast". | |
| Copies of private data | None: ids-only payloads are stored in `realtime.messages` for 3 to 4 days, then dropped with their daily partition. | Full rows go over the wire. They are not stored, but message bodies are sent. |
| Setup | Triggers plus one RLS policy on `realtime.messages`. Policies there are still allowed after the 2026-07-14 lockdown. | Add tables to the `supabase_realtime` publication; no triggers. |

Why ids-only rather than `realtime.broadcast_changes()` with full rows:

- Every database broadcast is stored in `realtime.messages` for up to 4 days. With full rows, message bodies and
  damage notes would sit there.
- Account deletion would then not remove everything. `delete_my_account()` redacts the user's messages to
  `[message removed]`, but stored broadcast copies would keep the original text for days.
- The refetch is cheap: one RLS-checked read per event.

---

## (b) Database part (3号): `supabase/21-realtime.sql` and `21-realtime-rollback.sql`

One transaction with a pre-check and a self-check, like 10 to 20. It needs 01 to 16 plus 18
(`18-return-time-stands.sql`: the loan event's trigger condition reads `due_proposal_at`), and works with or without
17. (The file was first planned as 18, renumbered to 19 when 18 became the return-time change, to 20 when 19
became `19-ready-items.sql`, and to 21 when 20 became `20-prepare-account-deletion.sql`; both ship before batch G.)

### b1. Pre-check

- `to_regclass('realtime.messages')` is not null.
- `to_regprocedure('realtime.send(jsonb, text, text, boolean)')` is not null.
- Read `pg_policies` for `schemaname = 'realtime' and tablename = 'messages'` and stop if any policy exists that this
  file does not create. Permissive policies are OR-ed, so a leftover `using (true)` from a tutorial would let anyone
  join any topic.

### b2. One sender helper

```sql
create or replace function public.rt_notify(p_user uuid, p_event text, p_payload jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_user is null then return; end if;                 -- deleted party, or no owner
  perform realtime.send(p_payload, p_event, 'user:' || p_user::text, true);   -- private
exception when others then
  raise warning 'rt_notify % failed: %', p_event, sqlerrm; -- a live update must never block a write
end $$;
revoke execute on function public.rt_notify(uuid, text, jsonb) from public, anon, authenticated;
```

- `realtime.send` already catches its own insert errors, such as a missing daily partition
  (`WarnSendingBroadcastMessage`). The extra handler covers anything else, for example a future signature change.
- The events are part of the writing transaction. A rolled-back write sends nothing, because `realtime.messages` is
  streamed by logical replication, which only carries committed rows.

### b3. Triggers (all AFTER ... FOR EACH ROW, SECURITY DEFINER, `search_path = ''`, revoked from public, anon and authenticated)

**`messages_realtime`**: AFTER INSERT, plus AFTER UPDATE OF `body`, `sender_id` WHEN either is distinct.

- The update case covers account-deletion redaction and the sender becoming NULL.
- Event `message` on insert, `message_changed` on update.
- Payload `{loan_id, message_id, sender_id}`. It goes to the loan's `lender_id` and `borrower_id`, read from `loans`;
  `rt_notify` skips a NULL party.

**`loans_realtime_ins`**: AFTER INSERT, for a new request.

**`loans_realtime_upd`**: AFTER UPDATE WHEN any of these is distinct: `status`, `due_at`, `due_proposal_at` (from 18),
`due_proposed_by`, `due_agreed_at`, `lender_id`, `borrower_id`, `item_id`.

- That covers every action in the scope, plus anonymisation.
- Event `loan`. Payload `{loan_id, item_id, status, old_status, role, actor}`:
  - `old_status` is null on insert.
  - `role` is `lender` or `borrower`, set per recipient.
  - `actor` is `auth.uid()`: the party who acted, or null for cascades and cron.
- It goes to the new `lender_id` and `borrower_id`. After anonymisation only the remaining person is left, and they
  get the event.

**`queue_realtime`**: AFTER INSERT OR UPDATE OF `status` OR DELETE.

- To the entry's `user_id`: event `queue`, payload `{role: 'waiter', entry_id, item_id, status, old_status}`. This is
  the "your turn" offer, set by `offer_next()` (06), and also join, pass, leave and expiry.
- To the item's owner, only when the old or new status is `offered`: event `queue`, payload `{role: 'owner', item_id}`.
  There is no entry id and no user id. The owner already sees who is queued through `queue_select`. This keeps
  `WaitingOffers` on `/messages` live. Other waiting people get nothing.
- On DELETE, use `old`. The owner lookup returns null when the item is being deleted, and the helper skips null.

**`loan_reads_realtime`**: AFTER INSERT OR UPDATE on the new table.

- Event `read`, payload `{loan_id}`, sent only to `new.user_id`.
- It keeps the badge in step across the reader's own tabs. The other person is never told; there are no read receipts.

Volume: one chat message produces 2 sends; a status change 2; an offer 1 or 2. Bulk statements, such as
`delete_my_account()` closing several loans, send one event per row and recipient. That is fine at our size.

### b4. Who may join which topic (the only policy on `realtime.messages`)

```sql
create policy pa_own_topic_read on realtime.messages for select to authenticated
  using ( realtime.messages.extension = 'broadcast'
          and (select realtime.topic()) = 'user:' || (select auth.uid())::text );
```

- No insert policy: clients cannot broadcast or track presence on any private topic.
- With "Allow public access to channels" off (section c6), public channels are refused too. Nobody can then use the
  project's message quota with the publishable key.
- The policy reads no tables, so the join check is cheap. Realtime checks it once per join and once per token refresh.

### b5. Read tracking: a new table, not new columns on `loans`

Why not columns on `loans`:

- Every read would fire `loans_before_update`, `loans_due_at` and the new loan event.
- That event goes to both people, which would leak read receipts.

```sql
create table public.loan_reads (
  loan_id      uuid not null references public.loans (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (loan_id, user_id)
);
create index loan_reads_user_idx on public.loan_reads (user_id);   -- the FK cascade on account deletion
alter table public.loan_reads enable row level security;
revoke all on public.loan_reads from anon, authenticated;         -- new tables get default grants; remove them
grant select on public.loan_reads to authenticated;
create policy loan_reads_select on public.loan_reads for select to authenticated
  using (user_id = (select auth.uid()));
-- no insert / update / delete policy: writes only through mark_loan_read()
```

### b6. Mark-read RPC

```sql
create function public.mark_loan_read(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from public.loans where id = p_loan and uid in (lender_id, borrower_id)) then
    raise exception 'read_not_party: not a party of this loan';
  end if;
  insert into public.loan_reads as r (loan_id, user_id, last_read_at) values (p_loan, uid, now())
  on conflict (loan_id, user_id) do update set last_read_at = excluded.last_read_at
    where exists (select 1 from public.messages m
                  where m.loan_id = p_loan and m.created_at > r.last_read_at);  -- no-op (and no event) when nothing is new
end $$;
revoke execute on function public.mark_loan_read(uuid) from public, anon;
grant  execute on function public.mark_loan_read(uuid) to authenticated;
```

Known edge case, accepted:

- `created_at` is the start time of the sender's transaction.
- So a message whose transaction started before a mark-read, but committed after it, can count as read. That window is
  a few milliseconds.
- When it happens, the reader is on that thread. The incoming event appends the message and marks the thread read
  again, so nothing is lost on screen.

### b7. Unread counts (only ever the caller's own)

```sql
create function public.my_unread() returns table (loan_id uuid, unread integer)
language sql stable security invoker set search_path = '' as $$
  select m.loan_id, count(*)::int
  from public.loans l
  join public.messages m on m.loan_id = l.id
  left join public.loan_reads r on r.loan_id = l.id and r.user_id = (select auth.uid())
  where (l.lender_id = (select auth.uid()) or l.borrower_id = (select auth.uid()))
    and l.status in ('requested', 'approved', 'handed_off', 'returned', 'damaged')   -- = getMyConversations()
    and m.sender_id is distinct from (select auth.uid())     -- a deleted sender (NULL) still counts
    and m.created_at > coalesce(r.last_read_at, '-infinity'::timestamptz)
  group by m.loan_id
$$;
revoke execute on function public.my_unread() from public, anon;
grant  execute on function public.my_unread() to authenticated;
```

- The status list must match `getMyConversations()` in `lib/data/me.ts`. Otherwise a cancelled loan with unread
  messages would show a badge that points at nothing.
- Indexes already exist: `loans_lender_idx`, `loans_borrower_idx` and `messages_loan_idx (loan_id, created_at)`.
  Messages per thread are capped at 300 (13).

### b8. Self-check at the end of 21

- The 5 triggers exist and are enabled.
- Every new function is SECURITY DEFINER (or invoker for `my_unread`), has a fixed `search_path`, and has exactly the
  grants above.
- `pa_own_topic_read` is the only policy on `realtime.messages`, and there is none for insert.
- `loan_reads` has RLS on; anon has no privilege on it; authenticated has `select` only.
- Each trigger function body contains the `exception when others` guard, via `rt_notify`.

### b9. Rollback (`21-realtime-rollback.sql`)

Roll back 21 before 18 if both ever have to go: the trigger `loans_realtime_upd` depends on the column
`due_proposal_at` (its WHEN condition), so 18's rollback cannot drop that column while 21 is applied.


- Drop the 5 triggers and their functions, plus `rt_notify`, `mark_loan_read` and `my_unread`.
- Drop policy `pa_own_topic_read` on `realtime.messages`. This is allowed after the lockdown.
- Drop table `loan_reads`.
- Self-check that all of it is gone.
- Event rows already in `realtime.messages` age out on their own within 4 days. They hold ids only.
- The app keeps working after a rollback:
  - No events: the fallback refetch still runs.
  - A missing RPC (`PGRST202`) means no badge.

### b10. Behaviour-test group 21 (`tests/behavior-test.sql`, same one-transaction style)

If `realtime.messages` has no partition for today (`no partition of relation`), print `INFO 21: no realtime
partition today, event checks skipped`; the other checks still run. Rows inserted by `realtime.send` in the test
transaction are visible to the test and roll back with it.

1. A message from L on an approved loan creates exactly one `message` row on `user:L` and one on `user:B`. Neither
   payload has a `body`, name or note key.
2. requested → approved (with `due_at`): one `loan` row per party, with `role` set correctly and `old_status = requested`.
3. A due-time proposal and an `accept_return_time` each emit `loan` to both parties.
4. Queue: C joins, then the item is returned and `offer_next` offers it to C. C gets `queue` with `role: waiter,
   status: offered`. The owner gets `{role: owner, item_id}` only. D, also waiting, gets nothing.
5. Join check (simulate the way Realtime does it, after reading the body of `realtime.topic()` with
   `pg_get_functiondef` to confirm which setting it reads):
   - As B with topic `user:B`: the select sees B's rows.
   - With topic `user:L`: 0 rows.
   - As anon: 0 rows.
6. As authenticated, a direct insert into `realtime.messages` is refused (no insert policy).
7. A refused write sends nothing. A message over the rate limit, inside `begin ... exception`, leaves no event row.
8. `mark_loan_read`:
   - For a non-party it raises `read_not_party`.
   - For a party it inserts once.
   - A second call with no new messages changes nothing and sends no `read` row.
   - After a new message from the other side, it updates and sends `read` to the reader's topic only.
   - The other party cannot select the reader's `loan_reads` row.
9. `my_unread()`:
   - After L sends 2 messages, B sees 2 for that loan and L sees 0 (own messages excluded).
   - After `mark_loan_read`, B sees 0.
   - A cancelled loan with messages is not counted.
   - A message from a deleted account is counted until read.
10. Account deletion (the existing deletion block):
    - `delete_my_account()` still succeeds.
    - The deleted user's `loan_reads` rows are gone.
    - The remaining party gets a `loan` event for each anonymised loan and `message_changed` for each redacted message.
11. Grants:
    - anon cannot execute `mark_loan_read` or `my_unread` and has no privilege on `loan_reads`.
    - authenticated cannot insert, update or delete `loan_reads`.
    - Nobody can execute `rt_notify` or the trigger functions.

Cleanup check afterwards: 0 rows in `loan_reads`, and `realtime.messages` rows from the test are rolled back.

---

## (c) App part (1号)

### c1. One connection per tab, owned by the layout

**New `lib/realtime/bus.ts`** (client-only module store, no React context):

- An event emitter for typed `LiveEvent`s.
- A ring buffer of the last ~200 events with their receive time.
- A `resync` signal.
- The unread snapshot (`total`, `byLoan`) for `useSyncExternalStore`, with a server snapshot of 0 so the static shell
  hydrates without a mismatch.
- `activeThread` (the loan id of the visible thread, or null).

**New `components/realtime/realtime-connector.tsx`** (`"use client"`, props `{ userId }`). It renders nothing.

- Uses the existing browser singleton from `lib/supabase/client.ts`.
- `await supabase.realtime.setAuth()`, then joins `supabase.channel('user:' + userId, { config: { private: true } })`
  with `.on('broadcast', { event: 'message' | 'message_changed' | 'loan' | 'queue' | 'read' }, ...)`.
- Validates each payload before emitting: known event names, `isUuid` on every id, a known status. Payloads are data
  only. They are never put into a URL or into `router.push`.
- Subscribe callback:
  - `SUBSCRIBED` the first time: fetch unread.
  - `SUBSCRIBED` again (rejoin after a drop): emit `resync`.
  - `CHANNEL_ERROR` / `TIMED_OUT`: nothing; realtime-js rejoins on its own with 1, 2, 5, 10 s backoff.
- Fallback triggers, each emitting `resync`, throttled to once per 5 s:
  - `visibilitychange` to visible;
  - `online`;
  - `pageshow` with `persisted` (bfcache).

  On each one, if `!supabase.realtime.isConnected()`, call `supabase.realtime.connect()` first.
- Hidden tabs: after 5 minutes hidden, `supabase.removeChannel(channel)`. realtime-js then closes the socket by itself
  after about 50 s with no channels. On visible: rejoin and `resync`.
  - Why: this keeps peak connections to tabs people are looking at (Free plan: 200).
  - It also matches Chrome's intensive timer throttling, which starts after 5 minutes hidden.
  - Do **not** enable `realtime.worker`: we disconnect hidden tabs on purpose.
- Do **not** rely on `heartbeatCallback('disconnected')`, which the Supabase KB recommends. In realtime-js 2.118.0,
  `_wrapHeartbeatCallback` returns before calling our callback for `'disconnected'`
  (`node_modules/@supabase/realtime-js/dist/module/RealtimeClient.js`, around line 580). The visibility and `online`
  handlers above do this job.
- Tokens: nothing to add. supabase-js calls `realtime.setAuth(token)` on `TOKEN_REFRESHED`, `SIGNED_IN` and
  `INITIAL_SESSION` (`_handleTokenChanged`), and realtime-js refreshes the token before reconnects and on heartbeats
  (`_setAuthSafely`). Realtime re-checks the policy on each new token. If no new token arrives, the server
  disconnects at expiry; the reconnect then fetches a fresh one.
- Sign-out and user change:
  - On unmount, or when `userId` changes, call `removeChannel`, clear the bus and set unread to 0.
  - Sign-out is a Server Action (`lib/auth/actions.ts`). Verify that the layout's gate re-renders without a user after
    the redirect (test step 11). If it does not, reload the page fully after sign-out (the Next docs suggest
    `window.location` for logout).

**`app/[locale]/layout.tsx`**:

- Add `<Suspense fallback={null}><RealtimeGate /></Suspense>`, the same pattern as `OnboardingGate`.
  `RealtimeGate` reads `getCurrentUser()` and renders `<RealtimeConnector userId={user.id} />` for signed-in members
  only.
- Signed-out visitors open no socket.
- Add a switch `REALTIME_ENABLED` in `lib/domain.ts`, next to `WRITES_ENABLED`, so live updates can be turned off
  without a rollback.

### c2. Event types (client)

```ts
type LiveEvent =
  | { type: "message"; loan_id: string; message_id: string; sender_id: string | null }
  | { type: "message_changed"; loan_id: string; message_id: string; sender_id: string | null }
  | { type: "loan"; loan_id: string; item_id: string | null; status: LoanStatus; old_status: LoanStatus | null;
      role: "lender" | "borrower"; actor: string | null }
  | { type: "queue"; role: "waiter"; entry_id: string; item_id: string; status: QueueStatus; old_status: QueueStatus | null }
  | { type: "queue"; role: "owner"; item_id: string }
  | { type: "read"; loan_id: string };
// plus the local signal { type: "resync" }
```

### c3. How live events meet server-rendered data (Next 16, cacheComponents)

From `node_modules/next/dist/docs`:

- `router.refresh()` "re-fetches data requests and re-renders Server Components ... without losing unaffected client
  state", clears the Client Cache for the current route, and does **not** invalidate server-side `"use cache"` data.
- `refresh()` from `next/cache` only works inside Server Actions, so it is not usable here.
- With cacheComponents, pages you leave are hidden with React `<Activity>`, not unmounted (up to 3 routes). Their
  Effects are cleaned up while hidden and run again when shown. Back and forward navigation reuse the hidden page.

Rules:

1. **Thread messages: local state, no refresh.**
   - The message list becomes a client component, initialised from the server props.
   - On an event, read the one row by id through the browser client (RLS).
   - Merge by message id, then sort by `(created_at, id)`.
   - The server props are merged in again on every render (`useMemo` over props plus live rows), so a later
     `router.refresh()` never drops or duplicates anything.
2. **Everything else: `router.refresh()`, debounced (400 ms), in `startTransition`.**
   - Personal reads use cookies and are not cached, so the refresh brings fresh data.
   - Public `"use cache"` data (item status, queue length) changes only through `updateTag` in the Server Actions, as
     today.
   - Database-side cascades, such as `offer_next` or a future cron job, still do not call `updateTag`. The public item
     page can lag by up to `cacheLife("minutes")`. Realtime does not change this.
3. **Hidden routes catch up when shown.**
   - A hook `useLiveRefresh(match)` subscribes in an Effect, so it is torn down while hidden.
   - On setup it checks the bus ring buffer for matching events (or a `resync`) since its last cleanup, and refreshes
     once if there were any.
4. **Watch for state initialised from props.** Such state ignores refreshed props, so fix it in the same change:
   - `components/queue-list.tsx:39` keeps `useState(initial)`, so a refresh would never show a new offer. Key the list
     by a signature of `initial`, or sync it in an Effect.
   - `ReturnTimeField`'s `start` (`components/request-form.tsx:391`) is fine: it is a draft.

### c4. Components and files to change

| File | Change |
|---|---|
| `lib/realtime/bus.ts` (new) | Store, ring buffer, unread snapshot, `activeThread`. |
| `lib/realtime/hooks.ts` (new) | `useLiveRefresh(match)`, `useLiveEvents(handler)`, `useUnread()`, `markLoanRead(loanId)` (throttled to once per 2 s, trailing). |
| `components/realtime/realtime-connector.tsx` (new) | Section c1. |
| `app/[locale]/layout.tsx` | `RealtimeGate` in Suspense. |
| `lib/domain.ts` | `REALTIME_ENABLED`. |
| `components/messages/live-messages.tsx` (new) | The list and bubbles taken out of `thread-view.tsx`; `useT` instead of `getT`. See the list below the table. |
| `components/messages/thread-view.tsx` | Render `<LiveMessages initial={thread.messages} ... />`. Add `useLiveRefresh(e => e.loan_id === thread.loanId && e.type === "loan")`, which updates the loan card, status, composer lock and "deleted account" state. |
| `components/messages/message-composer.tsx` | `.insert(...).select("id, loan_id, sender_id, body, created_at").single()`, then hand the row to the bus (`localMessage`) instead of `router.refresh()`. The live echo of the same id is skipped by the merge, so there is no duplicate. |
| `app/[locale]/messages/page.tsx` | `useLiveRefresh` on `loan` events, `message` events (order and new threads) and `queue` events with `role: owner` (WaitingOffers). Per-conversation unread dot (user decision) from `useUnread().byLoan`, live; its accessible name is the `"{count} unread message(s)"` plural string (c5); a conversation with 0 unread shows no dot. |
| `app/[locale]/lending/page.tsx` | `useLiveRefresh` on `loan` events with `role: lender`, and on `queue` events with `role: owner`. |
| `app/[locale]/queue/page.tsx`, `components/queue-list.tsx` | `useLiveRefresh` on `queue` events with `role: waiter`, and on `loan` events with `role: borrower`. The `useState(initial)` trap (c3.4) is fixed in batch G as finding 12; check that the fix is in before wiring the refresh. |
| `app/[locale]/item/[id]/page.tsx` (`RequestArea` / `MyRequest`) | `useLiveRefresh` on `loan` or `queue` events whose `item_id` is this item. |
| `app/[locale]/profile/page.tsx` | Badge on the Messages row; refresh the waiting-requests pointer on `loan` events with `role: lender`. |
| `components/mobile/bottom-nav.tsx` | Badge on the new Messages tab that 1号's nav change adds (user decision); not on "Me". |
| `components/site-header.tsx` | Badge on the desktop Messages link. |
| `docs/copy-en.md` (5号) | New strings, section c5. |

`components/messages/live-messages.tsx` in more detail:

- It merges live rows by id, as described in c3.1.
- On `message` or `message_changed` for this loan, it fetches that row by id.
- On `resync`, it fetches rows with `created_at >= last known created_at` and merges them.
- It calls `markLoanRead` when it is shown, when a message from the other person arrives while the tab is visible,
  and on `visibilitychange` to visible.
- It sets `activeThread` while shown.
- It announces a new incoming message in an sr-only polite live region.
- It scrolls to the newest message only if the reader was already at the bottom.

How the unread count updates:

- `useUnread()` calls `rpc('my_unread')` on the first `SUBSCRIBED`, on `resync`, and on `message` (from the other
  person), `read` and `loan` events, debounced by 500 ms.
- A `message` event for `activeThread` while the tab is visible does not bump the count; the mark-read follows instead.
- A `PGRST202` error (21 not applied yet) means no badge and no error.
- Show `9+` above 9. The accessible name is the plural string below; the visible badge is `aria-hidden`.

### c5. New English strings (5号 adds them to `docs/copy-en.md` and the translations)

- `"{count} unread message"` / `"{count} unread messages"` (plural): accessible name on the badge and the tab link.
- `"{count}+"`: the visible badge above 9. Kept as a string because some languages order it differently.
- `"New message from {name}"`: sr-only live announcement in the thread.
- `"This loan was updated."`: sr-only live announcement when the loan card changes because of the other person
  (`actor` is not me).

No visible "connection lost" banner: the refetch keeps the page correct without one.

### c6. Dashboard settings the user must change

1. **Realtime → Settings → "Allow public access to channels" → Disabled.**
   - Every join is then checked against the policy, and non-private channels are refused (`PrivateOnly`).
   - Today the toggle defaults to Enabled. Anyone holding the publishable key could then use public channels, and
     that counts against our message quota.
   - Do this when the user applies 21, or earlier: nothing uses public channels today.
   - Saving any Realtime setting disconnects all connected clients once.
2. Leave "Enable Realtime service" on (the default). Leave "Max concurrent clients" at the plan default.
3. Do **not** add tables to the `supabase_realtime` publication. Postgres Changes is not used.
4. Check which plan the project is on and the JWT expiry. Short expiry is recommended; the default is 1 hour.

### c7. Privacy page (5号 drafts; facts only, no legal text from me)

Yes, it needs a sentence. The facts:

- New stored data: for each conversation, the time you last opened it. It is used only to count your unread messages.
- Only you can see it. The other person is not told when you read their messages (no read receipts).
- It is deleted with your account.
- Live updates go through Supabase Realtime, the same provider. Each update notice contains only internal ids and a
  status, never message text or names. Notices are kept for at most about 4 days, then deleted.
- No new third party.

### c8. Free-plan limits

Free plan: 200 concurrent connections, 2 million messages a month, 100 messages per second, 100 channel joins per
second, 100 channels per connection, 256 KB broadcast payload.

How messages are counted: 1 sent plus 1 per subscribed client that receives it.

| Action | Realtime messages |
|---|---|
| One chat message | 1 sent + up to 2 people × open tabs. About 3 to 5. |
| One loan step | About 3 to 5. |
| One offer | About 2 to 3. |

10,000 chat messages and steps a month is about 50,000 messages, 2.5% of the quota.

Connections: one per open, visible, signed-in tab (hidden tabs drop off after 5 minutes). If the cap is reached, new
joins are refused (`too_many_connections`). The page still works and catches up through the refetch triggers.

---

## (d) Two-browser test plan

Set up two browsers, or one normal and one private window: A (lender) and B (borrower). Add C and D (two queued
people) for the queue steps. Open DevTools → Network → WS on B. "Live" means within about 2 seconds, with no reload.

1. A lists an item; B requests it. A's `/messages` shows the request live, and so does A's waiting-requests pointer on
   `/profile`.
2. A approves with a return time. B's thread shows Approved, the proposed time and the accept button, live. B's item
   page shows the new request state.
3. B accepts the time. A's card shows it agreed, and the hand-off button becomes enabled.
4. Messages both ways:
   - The receiver sees each one live.
   - The sender never sees a duplicate.
   - The receiver's badge goes up when they are not on that thread, and is cleared by opening it.
   - On the receiver's `/messages` list, that conversation's unread dot appears live and goes once it is read.
   - B's second tab clears too, through the `read` event.
5. A counter-proposal, decline, cancel, hand-off, return OK and return damaged: each updates the other side's card,
   and the lists, live.
6. Queue, with C and D waiting:
   - A marks the item returned. C's `/queue` shows "your turn" live.
   - A's `WaitingOffers` updates.
   - D's WebSocket receives nothing; check the frames.
   - C passes, and D gets the offer live.
7. Offline: B turns the network off for 30 s while A sends 2 messages. Back online, they appear (resync).
8. Phone: lock it for 2+ minutes, have A send, unlock. The message appears.
9. Hide B's tab for more than 5 minutes. The socket closes (WS panel). On return it reconnects, and anything missed
   shows.
10. Keep B open past the JWT expiry (1 hour+). Events still arrive.
11. B signs out. The WS closes. B signs in as another account: the old topic is gone and the badge shows the new
    account's count.
12. B deletes the account (only closed loans). A's open thread shows "Deleted account" and the composer locks, live.
13. Security, from B's console:
    - Joining `user:<A's id>` as private gives `CHANNEL_ERROR` (unauthorized).
    - A public channel is refused (`PrivateOnly`).
    - `send` on B's own topic is refused.
    - No WS frame contains message text, names or notes.
14. Activity: thread → inbox → browser Back to the thread. Messages that arrived meanwhile are there.
15. With `REALTIME_ENABLED = false`, no socket is opened at all.
16. Afterwards, look at Realtime usage (messages, peak connections) in the dashboard.

---

## (e) Risks, and what I could not verify

Risks and mitigations:

- **A missed event (dropped or offline).** The topic does not replay, and `realtime.send` drops a message when
  today's partition is missing. Mitigation: refetch on rejoin, visibility, `online` and bfcache restore. Broadcast
  Replay (25 messages, private only) is not used, because the refetch is needed anyway.
- **Policy breadth.** Another permissive policy on `realtime.messages` would widen access. Mitigation: the pre-check
  and self-check in 21 (b1, b8).
- **A write blocked by realtime.** Mitigation: the `exception when others` guard in `rt_notify`.
- **Refresh during an action.** A live refresh can change the loan card while a confirm dialog is open. The action
  then fails with the already-mapped errors (`due_at_changed`, `illegal loan transition`). That is acceptable; React
  state is kept.
- **Stale state from props.** `QueueList` would ignore refreshes until it is fixed (c3.4).
- **Peak connections on Free.** Mitigation: hidden tabs disconnect after 5 minutes. Several tabs per person still count
  separately.
- **A deleted user's other devices.** They keep a valid JWT until it expires (up to about 1 hour). They only ever
  receive their own topic, which carries ids.
- **The unread race.** A message can count as read in a window of a few milliseconds (b6). It is covered by the
  on-thread re-mark.
- **Public item data may lag.** Database cascades don't call `updateTag`; this is existing behaviour (c3.2).

Not verified (needs the database, the dashboard or a browser):

- The current Realtime settings: whether public access is on, the plan, and the JWT expiry.
- Whether any policy already exists on `realtime.messages`. `list_tables` only showed RLS on and 0 rows.
- The body of `realtime.topic()` and `realtime.send()` in this project's Realtime version. The docs say `send`
  catches its own errors.
- The client-side shape of a `realtime.send` payload. I expect `msg.payload` to be our jsonb; check it in test step 13.
- That `SUBSCRIBED` fires again on every automatic rejoin. The realtime-js code suggests it does (the join push keeps
  its hooks); confirm in test step 7.
- Whether the layout's `RealtimeGate` re-renders after the sign-out Server Action redirect (test step 11).
- Whether the realtime schema is exposed through the Data API. It is not by default; check Settings → Data API →
  exposed schemas.
Answered by the user (2026-10-31):

1. Should the badge count only unread messages, or also requests waiting for my answer? **Unread messages only.**
2. Should each conversation in the `/messages` list show its own unread dot? **Yes.** It comes from the per-loan rows
   of `my_unread()`; see c4.
3. Where does the bottom-bar badge go? **On the new Messages tab that 1号's nav change adds.**
