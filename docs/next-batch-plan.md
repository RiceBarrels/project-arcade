# Next batch plan: stepped sign-in, tab cross-fade, last-seen cache, Me button

Draft by 1号 (code session), 2026-11-06. This revision folds in the answers, 5号's cache questions, 6号's review and 4号's review.
Moved into docs/ by the coordinator on 2026-11-06, after the messages release (commit 3e36929). Build started the same day; owner: "发布之后直接开始做下一批".
Order: after the messages release, before the avatar batch.
Read for this draft: node_modules/next/dist/docs/app/guides/view-transitions.md, app/api-reference/components/link.md (transitionTypes), app/api-reference/functions/cacheLife.md, app/api-reference/directives/use-cache-private.md; and the current code named below.

## ANSWERS (2026-11-06, relayed by the coordinator; (owner) = the owner's own choice, the rest are the coordinator's calls)

1. Steps on every screen size, desktop included.
2. The password step shows the typed email with a "change" control back to the email step. The owner approved this echo as an exception to copy-en §17: it is read from the input only, never stored, never in the URL or the history state.
3. (owner) Sign-up order: email, then password, then display name, then city, then 18+ and terms.
4. Phone Back goes one step back, like the listing form, with history entries. There is also an on-screen Back.
5. Me becomes a pushed page with a Back button and no bottom nav.
6. Signed-out visitors get the same round button, going to sign-in.
7. (owner) The last-seen copy shows slightly dimmed, with no "loading" or "updating" text. It is inert until fresh data arrives, then the page is normal.
8. Max age 7 days; item pages capped at the last 20.
9. Home: no device cache, and no change to the server cache life.
10. Time-sensitive values (offer countdowns, due-back times) are hidden in the last-seen copy until fresh.
11. The cross-fade also applies to a tap on the top-bar site name that goes to Home.
12. Yes to a "What's new" entry; 5号 writes it.
- Step 0 of part C (a Suspense fallback doesn't hydrate on a cold load) went first and is confirmed. See C.

## REVIEWS FOLDED IN (2026-11-06)

**6号's review** (one blocker, A1-A6, B1, C1-C2, D1-D2, small items, the file split and 7 corrections to how the draft described current code). Each is in the body; the coordinator's decisions are:

| Item | Decision |
|---|---|
| Blocker | EMAIL_RE goes in `lib/auth/rules.ts`, a module that is neither "use client" nor "use server". `form-bits.tsx` is "use client", so the server action would get a client reference there and every sign-in would fail. (1号) |
| A1 | Focus stays in the field across steps. Next prevents default on mouse down, then the next field is focused synchronously. Prototype on an iPhone early. |
| A2 | Advance on the form's submit event, never on keydown (IME-safe). One `type="submit"` button sits outside the steps, with text that changes per step. `enterKeyHint` is "next", or "go" on the last step. |
| A3 | Reuse the wizard's `useStepFlow`, extracted as a shared hook with a parameterised step count, working at all widths. No second copy. The listing wizard is regression-tested. |
| A4 | A server error sends history back silently to the failing step, with the same mechanism as leaving. |
| A5 | On success, wait for popstate (with a timeout) before `location.replace`. Prototype the iOS "Save password" prompt early. |
| A6 | No `data-step` or `data-step-bar`: `globals.css` switches the page to the listing form's full-screen layout on `form [data-step]`. No pinned bottom bar for auth: Next and Back go under the field, and the on-screen Back lives in the step shell. |
| A smalls | "change" is a link-styled button. "Step n of total" goes in the field's `aria-describedby`. The mirrored username comes before the password in the DOM. |
| B1 | Stagger the fade: old out in about 150 ms, new in slightly later, about 300 ms in total. |
| C1 (and 4号 M1) | The whole copy is dimmed to 0.85-0.9 as an inactive state. Inactive UI is exempt from WCAG 1.4.3, and it lasts under about 2 s. |
| C2 | The copy renders its controls, disabled and inert, at the same size: no layout jump and no broken scroll restore. Time-sensitive rows keep their space with `visibility: hidden`. |
| C names | `data-last-seen-scope` on the page wrapper, `data-last-seen` on the copy's root, `data-last-seen-fresh` on fresh content (`data-fresh` is already used by chat rows). Agreed with 6号. Fresh content gets a short fade-in from dim. |
| D1 | `home-search.tsx` is in scope: when docked it needs room for two round buttons (`me-28`). (6号) |
| D2 | BodyHeader docking reserves end room for the Me button on layout-bar pages, and the fit measurement counts it. |
| D smalls | `bar-me` joins every `bar-queue` rule. Only one `ms-auto`, or both buttons in one container. The Me button is hidden on /login and /signup. 6号 fixes the stale bottom-nav comments. |
| Me icon | Keep our own Me SVG and its tap animation in the top-bar button: the owner said members without a photo keep the animated icon. The "follows the theme" exception extends to it; the coordinator updates CLAUDE.md when the batch is built. |
| File split A | 6号 owns the shared `useStepFlow` and the `components/auth/steps.tsx` shell. 1号 owns the fields, validation, error mapping and actions on top of the hook's interface. 6号 defines the shell props first. |
| Order | B's regression tests run after D's lib/nav.ts change. |

**4号's review** (0 blockers, 3 should-fix, 6 minor). The coordinator's calls are M1 (dim the whole copy), the cold-load fallback (visually empty, with an sr-only "Loading…") and M4 (hide the queue position and line length too). Where the rest landed:

| Item | Where it landed |
|---|---|
| S1 | Already fixed in the current release (`action={action}` on the auth forms and the email-only form). The stepped forms keep `action={action}` beside `onSubmit`, and never submit as GET. (A, Progressive enhancement) |
| S2 | Returning the target on success. A, Leaving after success: (i) the `js=1` flag, (ii) wait for popstate, (iii) a running count of our own entries, (iv) pending until unload, (v) history back on a server error, (vi) the header flicker is expected. The client re-checks the returned target with `safeNextPath` and never uses `next` from the URL. |
| S3 | (i) Only publicly visible items are saved. (ii) The queue copy is an explicit projection (no coordinates, no `owner_id`). (iii) The privacy wording: not shown after 7 days, deleted at the next visit; for 5号's [NEEDS REVIEW]. (C) |
| M2 | Ids in the shared views come from `useId` or a prefix. LastSeen renders nothing if fresh content is already there at hydration. (C) |
| M3 | `data-last-seen-fresh` is on every fresh branch, empty states and null stats included. (C) |
| M5 | The cookie reader builds on the matcher in `lib/messages/use-unread.ts`. It joins the `.0`/`.1` chunks, strips `base64-`, and is tested chunked. A transient auth error clears the store, which fails safe. (C) |
| M6 | The shared views take `t` as a prop and never call `getT`, so their keys stay in the client dictionary. (C) |
| (b) | `autocomplete="username"` is confirmed. The email field also gets `autocapitalize="none"` and `spellCheck={false}`. (A) |
| (c) | The sr-only "Loading…" doesn't conflict with the owner's rule. Tell the owner: on a cold load the copy can only appear after hydration, so the area is blank until then. (C) |

Short version:
- **A.** Sign-in and sign-up become one question per screen at every width, inside one `<form>`, built on the listing form's step hook (shared). History has one entry per step. The server actions' checks and errors stay. On success the actions return the target when called from script, and still redirect without it.
- **B.** A bottom-nav tap, or a tap on the site name to Home, marks `data-nav="tab"`. The page view transition then plays a short staggered fade. The bars stay put, and Reduce Motion gets no animation.
- **C.** While a member is signed in, item pages and their own Me, Lending and Queue pages are copied to localStorage as allow-listed data, never HTML. On the next load the same views render the copy, dimmed, inert, controls disabled, next to the Suspense boundary. A scoped `:has()` rule hides it the moment fresh content is in the DOM.
- **D.** "Me" leaves the bottom nav (three cells) and becomes a round button with our own animated Me icon at the end of the layout's phone top bar. /profile becomes a pushed page with a back bar and no bottom nav.

---

## A. Sign-in and sign-up, one question per screen (every width)

### Today
- **Sign-in** (`components/auth/login-form.tsx`): two fields, email (`autocomplete="email"`) and password, posting `signIn` from `lib/auth/actions.ts`. The errors are BAD_LOGIN, unverified (which adds the resend link), the rate limit, and GENERIC. On success it calls `redirect(next)`.
- **Sign-up** (`components/signup-form.tsx`): display name, city (optional), email and password, then the 18+ check and the terms check together, then "Create account".
  - `signUp` returns field errors keyed by input name, plus WAIT or the generic error.
  - It redirects to /check-email, and existing accounts get the same neutral page.
- **Pre-hydration submit:** since this release the forms have `action={action}` beside `onSubmit={submitWith(action)}`, so before hydration or without scripts they POST and never put fields in the URL (4号 S1).
- **No back bar:** /login and /signup are top-level pages, so on phones they show the layout's top bar and the bottom nav, not a back bar.
- **The fallback swap:** `app/[locale]/login/page.tsx` renders `<Suspense fallback={<LoginForm />}>` around `LoginBody`, which renders a second `LoginForm` with `next`. What was typed in the fallback instance is lost when the real one mounts. With steps, the person would also be thrown back to step 1.

### Steps
- **Sign-in:**
  - (1) Email, then Next.
  - (2) Password, then Sign in. This step shows the typed email (user text, `dir="auto"`, in a `<bdi>`) with a "change" control, a link-styled button that goes back to step 1 the same way as Back.
  - The echo is read from the email input only: never stored, never in the URL or the history state.
- **Sign-up (owner's order):**
  - (1) Email, then Next.
  - (2) Password, then Next. Like sign-in, this step shows the typed email with the "change" control.
  - (3) Display name, then Next.
  - (4) City (optional: Next works with it empty).
  - (5) The 18+ check and the terms check together, then "Create account". They stay together on the last step, just before submitting, as today.
- **No server call before the last step.** In particular there is no "is this email taken" check on step 1: that would reveal who has an account. The neutral /check-email outcome stays.

### One form, every field mounted
- All steps live in one `<form>`. The steps that aren't current are hidden, not unmounted, so typed values stay put. The server's HTML shows step 1 alone.
- The step markup uses neither `data-step` nor `data-step-bar` (A6). There is no pinned bottom bar: Next sits under the field. The on-screen Back lives in the step shell, because these pages have no back bar.

### Password managers
- **Step 1 field:** the email field becomes `type="email" autocomplete="username" autocapitalize="none" spellCheck={false}` on both forms. Today it is `autocomplete="email"`. 4号 confirmed "username" is the right token for the identifier, together with `new-password` on sign-up.
- **Password step:**
  - It also carries a mirrored username field before the password field in the DOM. Safari and 1Password look backwards for the username.
  - The mirrored field has no `name` (so it isn't submitted twice) and `autocomplete="username"`. It holds the typed email as its value and is visually hidden but not `display:none`, with `tabIndex={-1}` and `aria-hidden`.
  - The password field keeps `current-password` on sign-in and `new-password` on sign-up.
  - Safari's strong-password suggestion saves at once with the username it finds, which this field supplies.
- **Real devices:** the heuristics are undocumented, so real-device checks are required, and A5's prototype goes first (see Verification).

### Moving between steps (A1, A2)
- **Advancing on submit:** the form advances on its own submit event, never on keydown, which makes it safe with IME composition. On a step that isn't the last, the submit handler runs Next; only the last step dispatches the existing action through `submitWith`. The phone keyboard's Go and Next keys take the same path.
- **One submit button:** there is one `type="submit"` button, outside the steps, as the form's default button. Its text changes per step ("Next", then "Sign in" or "Create account").
- **Keyboard key:** the fields have `enterKeyHint="next"` on middle steps and `"go"` on the last.
- **Keeping the keyboard up:** focus stays in the field. The submit button prevents default on mouse down (as the chat composer's Send button does), so the field never blurs. The next step's field is focused synchronously, inside the same gesture, so iOS keeps the keyboard up. Prototype this on an iPhone first.
- **Per-step checks in the browser** reuse the server's rules and the same msg() keys: the email pattern, a password of 8 or more, a name of 1-60 characters, a city up to 80.
  - The pattern and limits move to `lib/auth/rules.ts` (neither "use client" nor "use server"), imported by both `actions.ts` and the forms. The server checks stay exactly as they are and remain the authority.
  - Sign-in step 1 checks only the email format (BAD_EMAIL). The server still answers BAD_LOGIN and never says whether an account exists.
- **Server errors after submit (A4, S2 v):** the form goes to the earliest step in the new order that has a field error: email, then password (`weak_password` included), then display name, then city, then adult and terms.
  - History goes back silently to that step's entry, with the same mechanism as leaving, so Back stays right.
  - Form-level errors (BAD_LOGIN, unverified with its resend link, WAIT, GENERIC) show on the last step.
- **Announcements:** "Step {n} of {total}" (an existing key) is in each field's `aria-describedby`, because focus lands in the field. Errors keep `role="alert"` as today.

### History (answer 4, A3)
- **The shared hook:** the listing form's `useStepFlow` (`components/listing/wizard.tsx`) is extracted into a shared hook by 6号, with a parameterised step count, working at all widths. The listing wizard changes only its import, and is regression-tested. There is no second copy.
- **What the hook already handles:**
  - its own count of step entries (Next rewrites the current entry's state);
  - a guard against double taps during the fade;
  - leaving with `history.go(-n)`, waiting for popstate with a timeout;
  - a reload that lands on a step entry (F31, `__paStepDepth`);
  - only our own Back slides, while the browser's Back and swipe change the step at once (`markStepBack` / `takeStepBack`).
- **The count survives a reload (S2 iii):** each entry holds a running count of our own entries, not just the step number. A reload that restarts at step 1 can then still pop the right number.

### Leaving after success (S2, A5)
- **Without the change:** the step entries would stay behind the next page, and Back from /profile after signing in would land on old login steps.
- **With scripts:** `submitWith` adds `js=1` to the FormData. Only then do `signIn` and `signUp` return the target on success instead of calling `redirect()`.
- **Without scripts or before hydration (S2 i):** there is no `js=1`, so they call `redirect()` as today. The checks and errors are unchanged in both paths.
- **The target:** it is `safeNextPath`'s output (sign-in) or /check-email (sign-up). The client re-checks it with `safeNextPath` and never reads `next` from the URL.
- **Order of steps (S2 ii, A5):**
  1. Go back past our own entries with `history.go(-count)`.
  2. Wait for popstate, with a short timeout.
  3. Only then call `location.replace(target)`: a full page load, as sign-out does, so everything renders with the new session.
- **Pending state (S2 iv):** the submit button stays disabled ("Signing in…" / "Creating account…") until the page unloads, not just until the action resolves.
- **Expected flicker (S2 vi):** the action sets cookies, so the response re-renders the current page and the header may flip to signed in for a moment before the full load. This is harmless.
- **Save-password prompt (A5):** whether this order keeps iOS Safari's "Save password" prompt is prototyped on an iPhone early, not at the end.
- **Review:** this is a change to actions.ts's success path; 4号 reviewed the security side (S2).

### Login page structure
- One LoginForm sits in the static shell.
- The hidden `next` input and the "You're signed out" line read the URL in the browser (`useSearchParams`, each in its own small Suspense).
- `signIn`'s `safeNextPath` stays the gate, so the form instance never swaps.

### Not touched
- access-form (the site access gate);
- forgot-password, check-email and reset-password (one field each; they got `action={action}` in this release);
- the actions' checks and error mapping.

### Shell contract (6号's draft, 2026-11-06; implemented after the freeze lifts, stubs first)

**`components/steps/use-step-flow.ts` (6号)**
- **Signature:** `useStepFlow({ count, stateKey, everyWidth?, start? })`. The auth forms pass `stateKey: "__paAuthStep"` and `everyWidth: true`. The listing wizard keeps `"__paStep"` and phones only.
- **It returns:**
  - `step`, `count`, `last`;
  - `next()`: called synchronously from the submit handler, with no await, so iOS keeps the keyboard up;
  - `back()`;
  - `jumpTo(step): Promise<void>`: silent, no motion, focuses that step's field;
  - `leave(): Promise<void>`: resolves after popstate, or after a timeout;
  - `motionRef`.
- **Inside the hook:** the reload restart (F31-style stale entries), the double-tap guard, its own entry count, our-Back-only slides, and Reduce Motion.

**`components/auth/steps.tsx` (6号), inside 1号's `<form>`**
- **Props:**
  - `flow`;
  - `steps: { id, question, identity?, content({ countId }) }[]`;
  - `submitLabel`, `pendingLabel`, `pending`;
  - `identity?: { line, changeLabel }`;
  - `footer?`.
- **The shell does:**
  - renders every step, with `hidden` on the steps that aren't current;
  - adds an sr-only "Step {n} of {total}" with id `countId`;
  - shows the identity line with the link-styled "change" button, which calls `flow.back()`;
  - provides the one submit button ("Next", then `submitLabel` or `pendingLabel`) and Back (`type="button"`, from the second step on), both under the fields;
  - sets `enterKeyHint`, and stops an IME confirmation Enter (`isComposing` or keyCode 229) from submitting;
  - uses `data-auth-step*` attributes;
  - moves focus between steps.

**1号's side**
- **onSubmit:**
  - not on the last step: `preventDefault`, then `validateStep(flow.step) && flow.next()`;
  - on the last step: `submitWith(action)(e)`, where `submitWith` adds `js=1`.
- **Fields:** each step's first focusable element is its main field, and its `aria-describedby` includes `countId`. The mirrored username sits in the password step before the password field.
- **Field error:** `await flow.jumpTo(earliest failing step)`.
- **Success:** `await flow.leave()`, then `location.replace(target)`.
- **Pending:** `pending={actionPending || leaving}`, so the button stays disabled until the page unloads.
- **Placement:** the hidden `locale` and `next` inputs sit inside the form, outside the shell.

**Settled with 6号 (2026-11-06)**
1. **Reloads:** every entry records its depth below the page's own entry (like `__paStepDepth`). After a reload at depth d, the form restarts at step 0, still at depth d.
   - `leave()` runs `history.go(-depth)`, stale entries included.
   - `jumpTo(k)` goes to base + k, and never into stale entries.
   - The wizard's known gap is closed too: Back on a restarted step 0 leaves the page in one press.
2. **`formError?: ReactNode`:** rendered outside the steps, above the buttons, visible on every step.
   - My `FormError` keeps `role="alert"`, and I clear the shown error on `next()` and `back()`.
   - **Without JS:** the shell's `<noscript><style>` shows every step and the final submit button, so the form still works.
   - **Pre-hydration POST:** when a POST re-renders with field errors, I pass `start` = the earliest failing step.
3. **`onMouseDown` preventDefault (A1):** the shell puts it on the submit button, Back and the "change" button, so focus never leaves the field on iOS. Keyboard use is unaffected.
- `pending = actionPending || leaving`, `js=1` and the in-memory email are acknowledged on both sides. The contract is fixed; 6号 delivers stubs first after the freeze lifts.

### Files
- **6号:** the shared `useStepFlow` (extracted from wizard.tsx, the import change in wizard.tsx, the wizard regression test) and the `components/auth/steps.tsx` shell. The shell covers the current step, the submit button and Back under the field, the shown email with its "change" control, the step motion, and Reduce Motion. 6号 defines the shell's props first.
- **1号:** `lib/auth/rules.ts`, login-form.tsx, signup-form.tsx, form-bits.tsx (the mirrored username field), the login page structure, the field checks, the error-to-step mapping, the `js=1` flag and the actions' success return, all on top of the hook's interface.

---

## B. Cross-fade between tabs (bottom nav, and the site name to Home)

### Today
- `app/[locale]/template.tsx` wraps page content in `<ViewTransition enter="page" exit="page" default="none">`.
- `components/mobile/nav-effects.tsx` sets `<html data-nav>`:
  - "forward" for links, through `linkDirection`;
  - "back" or "back-root" for the Back button;
  - nothing for a bottom-nav tap, or between two top-level pages.
- **The site name today:** tapping it slides forward from the layout-bar sub-pages (/check-email, /forgot-password, /verify-failed, /welcome: they are SUBPAGES in lib/nav.ts). From top-level pages it is instant.
- With no direction, everything has `animation: none`.
- **Named groups:** the bars (`top-bar`, `bottom-nav`, `bar-logo`, `bar-queue`, `bar-back`) and the per-page bar items (`.bar-item`).
  - A name on both sides never animates.
  - A name on one side only moves with its page through the `:only-child` rules (the WebKit workaround described in globals.css).

### Design
- **Direction:** nav-effects.tsx sets `data-nav="tab"` for a tap on a link inside `[data-bottom-nav]`, or on the site-name link (`[data-bar-logo]`), from any page where the site name shows. That replaces today's forward slide from the sub-pages above, which is more consistent.
  - It sets nothing under `prefers-reduced-motion: reduce`.
  - The same-path check still applies, so tapping the site name on Home itself does nothing.
  - The template's existing timer and token clear the direction, as for "forward".
- **CSS (globals.css):** a new block inside `@media (width < 48rem) and (prefers-reduced-motion: no-preference)`.
  - **Timing (B1):** `:root[data-nav="tab"]::view-transition-old(.page):only-child` fades out in about 150 ms. `...-new(.page):only-child` fades in starting slightly later, about 300 ms in total, with the tokens like forward.
  - The two pages are separate groups, so a plain cross-fade would show an empty middle.
  - No transform and no blur.
  - One-side-only bar parts (Home's queue pill, docked `.bar-item`s) fade in place for "tab" and don't slide.
  - Both-side names (the top bar, the bottom nav, the site name, the Me button) stay put through the existing rules. The bars don't move, and a both-side site name simply appears (accepted).
- **Reduce Motion:** no tab animation at all. The JS doesn't set "tab", and the CSS is behind `no-preference` too. The push and pop slide keeps its current Reduce Motion cross-fade, which is unchanged.
- **Kept apart from push and pop:** "tab" is its own value, so the forward, back and back-root rules never match it. The browser's back and forward and swipe gestures stay instant (popstate clears the direction).
- **Taps during the fade:** named parts aren't hit-testable during it, so it must stay short.
- **The mechanism:** the direction stays an html attribute rather than Link `transitionTypes`, to match the existing, iPhone-tuned system, unless 6号 prefers otherwise.

### Files and order
- **6号:** nav-effects.tsx, globals.css, and template.tsx if needed.
- **Order:** B's regression tests run after D's lib/nav.ts change ("profile" joins SUBPAGES).

---

## C. Show what this device last saw while a page loads

### Scope (answers 7-10, 5号's (a))
- **In scope:** while a member is signed in, item pages (publicly visible ones only) and their own Me (/profile), Lending and Queue pages.
- **Not in scope:**
  - Home: no device cache, and no change to the server cache life;
  - chats and the messages pages;
  - other members' profiles;
  - anything while signed out.

### Answers to 5号's cache questions (they set the privacy wording)
- **(a) Signed-out visitors don't get the feature.** Copies are written and shown only while a member is signed in. With nobody signed in, nothing is written, and any entries left over are cleared.
  - As first drafted, CacheOwner's null clear would have wiped a signed-out visitor's item copies on every full load, so they would never have helped.
  - I chose to drop the feature for them rather than keep public item copies, for four reasons:
    1. It keeps one rule that matches the owner's: signed out means no copy on the device. "Cleared on sign-out" then stays true afterwards too, and the privacy text needs one sentence.
    2. A shared or public device used signed out keeps nothing.
    3. There is little to gain. Signed-out item visits are mostly first visits, and within a visit Next's in-memory router cache already makes going back to an item instant.
    4. There is no "anonymous owner" state to get wrong at sign-in.
  - Every entry belongs to the one signed-in member. Their id is stored once in an owner record, not in each entry, and any copy shows only when it matches the session cookie's `sub`.
- **(b) When copies older than 7 days are deleted.**
  - The age counts from the entry's last save, which is the last fresh view of that page.
  - An expired copy is never shown: every read checks the age.
  - It is deleted at the first of three moments:
    - the next full page load (CacheOwner sweeps the prefix once per document);
    - the next save of any copy (the save sweeps expired entries and enforces the 20-item cap);
    - a read that finds it expired (deleted right after that render, never during it).
  - So the honest privacy wording is: not shown after 7 days, and deleted the next time the site is opened.
  - If the site is never opened again, the data stays until the browser clears this site's data. Safari does that after about 7 days without a visit; Chrome keeps it. No code runs while the site is closed. (4号 S3 iii agrees.)
- **(c) The minimum stored:** no other member's name or id, no listing, loan or queue-entry ids, no links.
  - The copy is inert, so its links need no hrefs.
  - List keys use the position in the stored list.
  - Other members' names (the borrower in Lending, the lender on an item page) are replaced by a shadcn Skeleton of similar width.
  - The only member data stored is the member's own, on Me.
  - **The one exception is photos.** A photo can't render without its public path, `owner_id/item_id/<random>.jpg`, which contains the lender's and the item's ids.
    - Only the first photo of each item is stored. The same public path is in the item page's HTML for anyone.
    - **Decided (coordinator, 2026-11-06):** store only the first photo's public path. It is already in every visitor's item-page HTML, and it avoids a jump when the real photo arrives. The privacy paragraph names it in its list of what is stored (5号).

### Step 0 (done)
- **Question:** on Next 16.4.2 and React 19.3, does a client component inside a pending Suspense fallback run on a cold load?
- **Result (2026-11-06): it doesn't. Confirmed in the dev build and in a production build (partial prerender).**
  - **Setup:** a probe page in proj6 only, since removed. Script: scratchpad/sb/probe0.ts, a CDP run at phone size with every POST and Server Action aborted (none were sent).
  - **The probe:** a client component inside the fallback, another next to the boundary (the planned LastSeen), and content that waits 3 s, then renders a marker.
  - **Cold load:** the fallback's client component never ran. It had no effect, and its `useSyncExternalStore` stayed on the server snapshot. The sibling hydrated (about 0.15 s in production) and switched to its client snapshot while the fallback was still up.
  - **Cold load with every script held 7 s:** the fresh HTML was swapped in at about 3.1 s, before hydration, and the scoped `:has()` rule hid the sibling at once.
  - **Client navigation:** the fallback's client component did run, as expected, and the sibling was there in the first frame.
  - In all three cases, no frame showed both the copy and fresh content, and there were no hydration warnings or errors.

### What Next gives and doesn't (from the docs)
- The client router cache is per tab and in memory. It lasts for cacheLife `stale` (5 minutes for "minutes") and is gone after a reload.
- `'use cache: private'` is not stored across production requests.
- Nothing in Next keeps rendered pages on the device, so this has to be ours.

### Today, per page
- **Item** (`item/[id]/page.tsx`): the whole item block is one Suspense with "Loading…", because the id is a runtime param, even though `getItem` is cached on the server. The viewer's own parts (request box, queue place, sticky bar) stream separately.
- **Me, Lending, Queue:** private pages (proxy.ts redirects signed-out visitors before any HTML). They show "Loading…" or "Loading your queue…" until the session-based reads finish.

### Structure
- **Placement:** the copy goes next to the boundary, in the static shell (Step 0):
  `<div data-last-seen-scope><LastSeen page="lending" /><Suspense fallback={...}><Fresh .../></Suspense></div>`
- **Reading:** `LastSeen` reads storage through `useSyncExternalStore(subscribe, getSnapshot, () => null)`.
  - The server and the hydration pass render nothing, so hydration is clean.
  - Right after hydration, React renders it from the client snapshot. On a client navigation it is there in the first frame.
  - `getSnapshot` memoizes the parse by the raw string, so it returns a stable value.
  - **M2:** if its scope already holds fresh content at hydration (the HTML arrived first), `LastSeen` renders nothing at all.
- **The fresh marker:** fresh content carries `data-last-seen-fresh` on every branch: empty states, null stats and errors included (M3). A scoped rule, `[data-last-seen-scope]:has([data-last-seen-fresh]) > [data-last-seen] { display: none }`, hides the copy the moment fresh HTML is in the DOM.
  - The rule also covers HTML swapped in before hydration.
  - It is scoped per page because Next keeps visited pages in the document, hidden. Home's `[data-home-results]` rule already works this way.
  - `LastSeen` unmounts itself once fresh content has mounted.
  - Fresh content arrives with a short fade-in from the dim level (6号). This is opacity only, so it stays under Reduce Motion.
- **The cold-load fallback (coordinator):** the server fallback of these pages is visually empty, with an sr-only "Loading…".
  - So on screen the sequence is blank, then the dimmed copy, then fresh content. No loading text ever shows, and there is no inline script.
  - Without a copy (first visit, expired, signed out, another member), the area is blank until fresh content arrives, with the sr-only "Loading…" for screen readers.
  - Tell the owner: on a cold load the copy can only appear after hydration, so there is a short blank before it (4号 (c)).
- **Look (owner, C1):** the whole copy is dimmed to one value, 0.85-0.9, set once in globals.css (6号), as an inactive state. There is no visible text about loading.

### Data, not HTML
- **Rejected: saving the region's `innerHTML` and restoring it.**
  - It would turn any future XSS into a persistent one stored on the device.
  - It duplicates element ids.
  - It is locale-bound, and it breaks client-only widgets.
- **Instead:** each page passes an explicit allow-list of fields to a tiny `SaveLastSeen` client component inside the fresh content. It writes after commit, only while the cookie has a member id. `LastSeen` renders the same view component the fresh page uses, from that data.
- **Shared views:** each page body is extracted into a shared view, with no visual change.
  - **M6:** the shared views take `t` as a prop and never call `getT`; otherwise scripts/i18n-lib.ts would treat their keys as server-only and drop them from the client dictionary. Lending's `LoanCard` already takes `t: Translator`.
  - **M2:** ids inside them (`meeting-area-title`, `queue-title` and the like) come from `useId` or a per-instance prefix, because the copy and fresh content can be in the DOM at once.
- **Allow-lists (minimum):**
  - **Item:** title, status (badge only), category, condition, the first photo's path, the price box fields, description, the public area text.
    - Saved only when the item is publicly visible, never when the viewer can see it only because they own it (status hidden; S3 i).
    - Not the lender's name or stats (a Skeleton), not the item id.
    - Never the exact meeting address or coordinates. Never the viewer's request or queue state.
  - **Me:** the member's own display name, city, member-since date, bio, stats.
    - Not the "Your move in N chats" pointer: it comes from chats.
  - **Lending:**
    - Loans in progress: item title and status. Not the borrower's name or id (a Skeleton), not the loan id.
    - My listings: title, category, first photo path, status, and the open-loan flag. Not the item id.
    - No return or due-back times (answer 10).
  - **Queue:** an explicit projection, never the props QueueList gets (S3 ii: `QueueRow.item` is the full item, with approximate coordinates, `owner_id` and damage terms). Item title, category, first photo path, and status only.
    - No offer countdown (answer 10). No position or line length (M4).
    - No entry or item ids.
  - **Never:** chat contents, the messages list, cards, positions, coordinates or Near you.
- **Time-sensitive values (answer 10, C2):** offer countdowns, due-back or return times, queue positions and line lengths aren't stored at all. In the copy their rows keep their space with `visibility: hidden`, so nothing jumps when fresh data arrives. The copy runs no timers.
- **Payload:** the saved fields travel once more in the RSC payload. This is small for Me and Queue and moderate for Lending.

### Stale must never allow a wrong action
1. **C2:** the copy renders its controls (the List button, a loan card's buttons, Sign out on Me) at the same size. They are `disabled`, with no form action bound, so the layout doesn't jump and scroll restore isn't broken.
2. The copy's root is `inert`, so nothing in it responds or takes focus until fresh data replaces it.
3. Time-sensitive values are hidden (above).
4. The server actions already re-check everything (`canRequest`, the queue rules), so even a stale or modified client can't make a wrong write.

### Whose copy may show (user switch)
- **The gate:** the owner record holds the signed-in member's id, once. Any copy shows only when that id equals the `sub` of the access token in the current Supabase auth cookie, read synchronously in the browser.
  - No cookie means nothing shows and nothing is written. A different id means nothing shows, and everything is cleared.
- **Reading the cookie (M5):** a small shared helper builds on the cookie matcher in `lib/messages/use-unread.ts`. It joins the `sb-…-auth-token.0`/`.1` chunks in order, strips the `base64-` prefix, decodes the session JSON, and reads the access token's `sub`. It is tested with a chunked cookie.
  - The cookie is readable by scripts by default in @supabase/ssr 0.12.7 (`httpOnly: false`).
  - The token isn't verified there. It only decides whether this device's own copy may show, and it never authorizes a server read.
- **Why the gate:** on a client navigation the copy renders before proxy.ts can answer with a redirect.
- **CacheOwner:** a small client island in `components/user-slot.tsx` (root layout, streamed) gets the signed-in id or null.
  - Null (a signed-out render) clears everything.
  - A different id clears everything, then records the new one.
  - It also sweeps expired entries.
  - `getCurrentUser` maps getClaims errors to null, so a transient auth error also clears the store. That fails safe (M5). Only a thrown read (`undefined` in UserSlot) leaves it alone.

### Clearing (everything under one key prefix)
- **Sign-out:** `SignOutForm`'s submit handler clears before its `auth.signOut()`. A sign-out without JS is caught on the next render by CacheOwner (null).
- **Account deletion:** `delete-account.tsx` clears just before calling `deleteMyAccount` (a failed deletion only costs the cache). The redirect to `/?account=deleted` renders signed out, and CacheOwner clears again.
- **User switch:** the sign-in and sign-up final submits clear before dispatching. A switch made any other way (an email link, another tab) is caught by the cookie-id gate and CacheOwner.
- **Language:** the locale is part of the key, so a copy in one language never shows in another.
- **Age:** see (b). Item entries are capped to the last 20 seen, oldest dropped at save. A version bump in the key prefix drops everything.
- **Robustness:** every storage access is in try/catch, as in components/my-position.ts, covering private windows, full or blocked storage and Safari's clearing. A malformed entry is deleted, and an error boundary around `LastSeen` renders nothing.

### Privacy page
- 5号 drafts one plain fact for content/legal/en/privacy.md near line 87, where the list of local storage entries is (and in the translations), with a [NEEDS REVIEW] note. Roughly:
  - while you're signed in, a copy of the item pages and of your Me, Lending and Queue pages that you last saw is kept in local storage on this device, to show, dimmed, while a page loads;
  - it holds your own profile details and the items as you saw them, with their first photo's public address;
  - it never holds other members' names, chat contents, addresses or your position;
  - it is removed when you sign out, delete your account, or another member signs in on this device;
  - a copy older than 7 days isn't shown, and it is deleted the next time you open the site (if you don't, your browser keeps it until it clears this site's data).
- No invented legal text.

### Files
- **1号:**
  - lib/last-seen.ts (keys, version, the gate, clearing, age and cap) and the cookie helper;
  - the LastSeen and SaveLastSeen logic and CacheOwner;
  - the allow-lists and projections;
  - the shared view extraction for Item, Me, Lending and Queue (markup unchanged; 6号 reviews);
  - the clearing hooks in sign-out-form.tsx, delete-account.tsx and the auth forms;
  - the `data-last-seen-fresh` marker on every branch.
- **6号:** the dim value and the fade-in from dim, the `:has()` hide rule, and the visually empty fallback with its sr-only "Loading…" (globals.css and the fallbacks' look).
- **Shared page files** (item, profile, lending and queue pages; 6号 has edited profile/page.tsx before): one owner per file per step, agreed with the coordinator before starting.

---

## D. "Me" moves to a round button in the phone top bar

### Design (answers 5, 6)
- **lib/nav.ts:**
  - TABS drops "me", leaving Home, Lending and Messages.
  - `activeTab` maps profile, settings, queue, language and appearance to null.
  - "profile" joins SUBPAGES, so the button's link slides forward (push) and Back slides back.
  - Its sub-pages keep their back bars as they are: settings and queue go back to /profile. Language and Appearance go back to /profile when signed in, and to Home ("/") when signed out.
- **Profile page:** /profile renders `<TopBar back fallback="/" />` like the queue page. The layout's bar and the bottom nav are hidden there, so there is no bottom nav on Me, and the button needs no "current" state. Its BodyHeader docks into the back bar as on other back-bar pages (6号 checks the two docked buttons).
- **bottom-nav.tsx:** three cells (`grid-cols-3`), the pill `w-1/3`, and the tab icons for three. 6号 also fixes the stale comments ("four cells", "the other tabs are muted").
- **top-bar.tsx (layout variant):**
  - A round 44px button at the end: after the queue pill on Home, alone at the end on Lending and Messages.
  - Only one `ms-auto`, or the pill and the button in one container, so the free space doesn't split between them.
  - It has its own view-transition name, `bar-me`, which joins every rule that lists `bar-queue`:
    - the group's `animation: none`;
    - `z-index: 100`;
    - the hidden old picture and the new picture without animation;
    - the forward, back and back-root `:only-child` rules;
    - the new tab rules.
  - **Icon (coordinator):** our own Me SVG from tab-icons.tsx, with its tap animation (none under Reduce Motion). The "follows the theme" exception that covers the tab icons extends to this button; the coordinator updates CLAUDE.md when the batch is built. The avatar batch later shows the photo for members who have one.
  - Its accessible name is "Me" (an existing key).
  - It is hidden on /login and /signup, where it would only lead back to sign-in.
- **Signed-out visitors (answer 6):** elsewhere the same button goes to /profile, and proxy.ts sends them to sign-in with `?next=/profile` and back, as the Me tab does today. The button is static in the shell, with no session read.
- **Fitting:**
  - `useQueueFit` counts the Me button's width and gap when deciding whether the queue pill folds.
  - **Tell the owner:** at 320px even the English "My queue" may fold to its icon. The site name is about 140 px and the pill about 120, plus 56 for the button, against about 288 px of room.
- **Docking (D1, D2):**
  - When Home's search docks into the bar, `home-search.tsx` leaves room for two round buttons (`me-28`; about 176 px of search at 320px). This is 6号's file.
  - On layout-bar pages, BodyHeader docking reserves end room for the Me button (44 px plus the gap), so Lending's docked "List" sits before it. The fold measurement counts that room.

### Files
- **6号:** bottom-nav.tsx, tab-icons.tsx, top-bar.tsx, home-search.tsx, body-header.tsx docking, globals.css.
- **1号:** lib/nav.ts, and the profile page's TopBar (whoever holds that file at the time).

---

## Copy 5号 needs (all in docs/copy-en.md first; nothing is invented in code)

- **Sign-in and sign-up steps:**
  - a short question or heading per step, in the game-style voice. Sign-in: email, password. Sign-up: email, password, display name, city, the final check step.
  - "Next", "Back", "Skip" and "Step {n} of {total}" already exist.
- **Password step (answer 2, the owner's §17 exception):** a line showing the typed email, for example "Signing in as {email}" (and a sign-up equivalent), plus the "change" control's text. Both are new.
- **Pending text:** "Signing in…" and "Creating account…" exist.
- **Me button:** "Me" exists; no new strings.
- **Last-seen copy:** no new strings. "Loading…" (existing) stays sr-only.
- **Privacy page:** the fact above, in all languages.
- **"What's new" entry for this batch (answer 12).**
- **copy-en.md updates:**
  - 17 (auth forms, step by step, the new sign-up order, the email echo exception);
  - 18.2 (three tabs; "Signed out, tapping Lending, Messages or Me" becomes the Me button);
  - 18.3 (the Me page is opened from the top-bar button, with a back bar; "the Me tab goes to sign-in");
  - 31.1 (the top bar now has two buttons on Home);
  - a new section for this batch.

## Verification, per part

All parts: tsc, lint, a clean build that keeps .next/dev, and i18n:check, all exit 0. 4号 reviews. The owner tests on the Preview. No git and no production.

- **A:**
  - **Early prototypes, before the full build, on a real iPhone:**
    - the keyboard stays up from step to step (A1);
    - iOS Safari still offers "Save password" after the leave order (A5).
  - **CDP on my own dev server (3100), every POST and Server Action aborted:**
    - the step flow at phone and desktop widths;
    - Enter and the keyboard's Next/Go keys advance through the submit event;
    - a Japanese or Chinese IME confirmation Enter doesn't advance (CDP `Input.imeSetComposition`; also by hand);
    - one submit button, focus kept in the field, `aria-describedby` with the step count;
    - the shown email and its "change" control;
    - history: Back one step at a time, and a reload restarting at step 1 with the count still right;
    - a server error going back to the failing step with history in step (server answers simulated in proj6 only);
    - leaving after success: no step entries left behind, and the button disabled until unload;
    - without scripts: a POST with nothing in the URL, and with no `js=1` the action redirects as today.
  - **The listing wizard regression test** after the hook extraction (A3).
  - **Real sign-in or sign-up** against the shared Supabase only with the owner's approval for that run, through the coordinator.
  - **Password managers** on real devices: iPhone Safari with iCloud Keychain (saving after sign-up, filling on sign-in, the strong-password suggestion), Chrome's password manager on desktop, and 1Password if the owner uses it. Part of the owner's Preview test.
  - VoiceOver, RTL (ar), 320px width, Reduce Motion.
- **B (after D's lib/nav.ts):**
  - **CDP phone emulation:**
    - a bottom-nav tap and a site-name tap to Home both set `data-nav="tab"`, including from the sub-pages that slid forward before;
    - during the transition, `document.getAnimations()` shows only the staggered fade on `.page` and on one-side-only bar parts, with nothing on `top-bar`, `bottom-nav`, `bar-logo` or `bar-me`;
    - forward, back and back-root are unchanged;
    - emulated Reduce Motion gives zero animations;
    - A to B to A, with A restored from Next's hidden pages, fades both ways.
  - **WebKit:** the owner's iPhone Safari test on the Preview, because earlier WebKit bugs showed only on a real iPhone. Playwright WebKit would need a browser download, which needs the owner's permission.
- **C:**
  - Step 0 is done.
  - **Cold load with a stored copy:**
    - no hydration warnings;
    - blank, then the dimmed copy, then fresh content, with no visible loading text;
    - fresh HTML that arrived before hydration means no copy at all (M2);
    - Supabase reads delayed in proj6.
  - **Client navigation:** the copy is in the first frame.
  - **Markers and ids:**
    - every fresh branch hides the copy (empty states, null stats; M3);
    - no duplicate ids while both are in the DOM (M2).
  - **Gate:**
    - a different `sub` (also with a chunked cookie, M5) means nothing shows and storage is cleared;
    - signed out, nothing is written;
    - sign-out, a signed-out render and the deletion path (stubbed in proj6; never a real deletion) leave no last-seen keys.
  - **Inert:** taps at the copy (`elementFromPoint`) do nothing. Its controls are disabled and the same size as fresh, so the layout doesn't shift when fresh arrives (compare the boxes).
  - **Allow-lists:**
    - each stored entry has exactly the allowed keys: no coordinates, `owner_id`, countdown, due-back, position or line length;
    - a hidden item isn't saved;
    - chat pages and Home write nothing.
  - **Ages and caps:** a copy older than 7 days doesn't show and is swept at the next load. The 21st item page drops the oldest. A language switch shows no copy in the other language. Full or blocked storage gives no errors.
- **D:**
  - Three tabs at 320, 375 and 430px.
  - The queue pill folds correctly next to the Me button in English and the long languages.
  - Home's docked search leaves room for both buttons.
  - Lending's docked "List" sits before the Me button.
  - The Me button pushes and slides forward. Me has a back bar and no bottom nav, and Back returns.
  - The button is hidden on /login and /signup.
  - The Me icon's tap animation plays, and not under Reduce Motion.
  - Signed out: the button goes to sign-in, then back to /profile after signing in.
  - RTL mirror, the accessible name.

## Risks

- **Auth:**
  - Password-manager heuristics are undocumented and differ by browser, so a stepped form can stop saving or filling. Mitigations: one form, the username always present before password fields, the right autocomplete tokens, and early real-device prototypes.
  - The iOS keyboard dropping between steps (A1) is the main feel risk, prototyped first.
  - The shared step hook touches the listing wizard, which is regression-tested.
  - The actions' success path changes only when called from script (`js=1`). Without scripts it redirects as today, and the checks and errors are unchanged.
  - The "never reveal an account" rules are kept: no server call before the last step, and errors are unchanged.
- **Cache privacy:**
  - Personal data in plain local storage on the device. This is limited by:
    - the allow-lists (no other members' names or ids, no coordinates, no chats);
    - signed-in only, with the cookie-id gate;
    - clearing on sign-out, deletion, user switch and signed-out renders;
    - the 7-day limit;
    - a privacy fact.
  - On a client navigation the copy can show before proxy.ts redirects, which is why the gate exists.
  - Anyone at the device's open browser can read local storage, as with any site data.
- **Hydration:** server and hydration render nothing (server snapshot null). Step 0 proved the structure. Activity-hidden pages need the per-scope `:has()` rule.
- **View transitions on WebKit:**
  - One-side-only names must animate only through `:only-child` (globals.css notes).
  - Safari before 18.2 drops rules that name a view-transition class, and iOS before 18 has no API: both mean an instant switch, which is fine.
  - The fade must stay short.
- **Other:**
  - The RSC payload grows by the saved fields.
  - The shared view extraction touches page files that other sessions also edit.
  - The avatar batch will add the photo to the Me button and to the Me copy (photo URL only).

## Decided by me in this draft (for review)

1. The email field uses `autocomplete="username"` (4号 agreed), and password steps carry a name-less mirrored username field before the password.
2. Sign-up's password step shows the typed email with the "change" control too, the same as sign-in's (answer 2, applied to both forms).
3. `signIn` and `signUp` return their target only when the request carries `js=1`; otherwise they redirect as today (4号 S2).
4. The cookie `sub` gate decides whether any copy may show. CacheOwner in user-slot.tsx clears on a signed-out render or a different member.
5. A data snapshot, not innerHTML. Signed-out visitors get no copies (5号's (a)). Other members' names become Skeletons. The first photo's public path is the one stored path (the coordinator decided this on 2026-11-06).

Status: parked until the messages release. The coordinator then moves this plan into docs/ and starts the batch.
6. The tab direction stays an html attribute (`data-nav="tab"`), not Link `transitionTypes`, unless 6号 prefers the latter.
