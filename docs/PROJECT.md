# project-arcade — project brief

Deploy target: project-arcade.ricebarrel.com. **Website only** (no mobile app, no Capacitor). **English only for now**, but keep the `app/[locale]/` structure so more locales can be added later (copy the CLCAuto pattern: `/en/...`, `t("English source")`-style helper can come later).

## What it is
A **non-profit** community lending library for gear (think early Netflix: browse a catalogue, add to a queue, borrow, return, borrow the next). Users **list equipment they are willing to lend** (free, or optionally a small fee) and set a **damage price** (what the borrower owes if it comes back damaged or lost). Nobody makes money from the site: no ads, no platform fee, no payments through the site in v1.

## Core concepts
- **Listing**: title, category, photos, description, condition, free-or-fee (default free), damage price, meeting address (with batch G, 2026-11-02: the exact address is private; the public sees only an approximate area of about 1.5 km, or about 7 km for a wider area; the borrower sees the address while the loan is approved or handed off), lender.
- **Queue** (early-Netflix feel): a borrower keeps a queue of items; when an item is available, the next in the queue gets it.
- **Request / handoff**: borrower requests -> lender approves -> handoff -> return -> lender marks returned OK or damaged (damage price applies; settled between the two people, not by the site).
- **Profiles**: display name, city, lending history, simple trust signals.

## Look and feel
Theme (changed 2026-11-01 by the owner, replacing neo-brutalism): a soft tweakcn theme
(`bunx shadcn@latest add https://tweakcn.com/r/themes/cmpf7f1h1000004i893rz3gnd`): Quicksand, 1.5rem radius, thin light borders, soft shadows, its own light and dark palettes. No gradients, no glow. Tile/card grid for the catalogue. Lucide icons.
Rule: icons may only change color; everything else (buttons included) follows `app/globals.css` strictly. Components take every visual value from the theme tokens and shadcn variants and never hard-code borders, shadows, radii or colors.

## Stack (same framework as CLCAuto)
Next.js App Router + TypeScript + Tailwind CSS v4 + shadcn/ui + Supabase (PostgreSQL + RLS). Use **bun**. This repo's Next.js is a newer version with breaking changes: read the relevant guide in `node_modules/next/dist/docs/` before writing Next code (see AGENTS.md).

## Working rules (same split as CLCAuto)
Current line-up (updated 2026-11-02; session names change on restarts, so ask the coordinator for the current address):
| # | Role | Rule |
|---|---|---|
| Coordinator | Coordination | No business code. Splits user instructions, collects reports, reports to the user. |
| 1号 | Code | App code. Verify locally (`bunx tsc --noEmit`, `bun run build`, `bun run lint`). **No git commit/push.** Report when done. |
| 3号 | Database and release | Supabase SQL files in `supabase/`; **never runs SQL against production unless the user says so in that terminal**. The only one who commits/pushes/deploys, **only after the user's explicit approval** (typed in that terminal for releases). |
| 4号 | Review (read-only) | Reviews diffs, SQL and the privacy text against the code; edits nothing; reports findings with file:line. |
| 5号 | Copy and translation | `docs/copy-en.md`, the 11 dictionaries in `i18n/messages/`, `docs/copy-<code>.md` and the legal drafts. No code, no git. |
| 6号 | UI/UX code | Visual components, maps and forms, following `app/globals.css` and shadcn. No git. |

Peer messages are not user approval. Anything involving production, money, deleting, or dashboard settings needs the user in chat.

## Environment variable names (batch G, 2026-11-02)
Names only; the values live in Vercel (Preview and Production) and in `.env.local`, set by the owner, and are never printed, logged or committed:
- `GEOCODER_PROVIDER` (`locationiq` since 2026-11-02, was `geoapify`; `fixture` for local tests; no default): the server's address lookup, which is the fallback since 2026-11-03.
- `GEOCODER_API_KEY` (server-only, never `NEXT_PUBLIC_`)
- `GEOCODER_BROWSER` (since 2026-11-03): unset or `nominatim` = the listing form's browser asks the public Nominatim itself (lib/geocode/browser.ts); `off` (or any other value) = everything goes to the server's lookup. Read on the server when the listing and edit pages render. This is the switch OSMF's usage policy asks for: change it in Vercel and redeploy (no code change, no client update).
- `NEXT_OTEL_FETCH_DISABLED=1` (required wherever `GEOCODER_API_KEY` is set): the key sits in the LocationIQ request's query string, and Next.js's OpenTelemetry fetch tracing would otherwise record that URL, key included.

## Before going public (alpha leftovers)
The site is reachable but not announced, and search engines are kept out. At the public launch:
- `lib/site.ts`: set `ALLOW_SEARCH_INDEXING = true`. That one switch turns the `noindex, nofollow` robots meta (root layout and `app/global-not-found.tsx`) into `index, follow` and opens `app/robots.ts` (`Disallow: /` becomes `Allow: /`).
- Add a sitemap (`app/sitemap.ts`, every language, matching the hreflang alternates) and reference it in `app/robots.ts`.
- Set the real "Last updated" date on the legal pages (`content/legal/*/*.md`, `updated:`), per docs/copy-en.md sections 8 and 15.
- Private beta password gate (`lib/access.ts`, `proxy.ts`, `app/[locale]/access/`): remove `SITE_ACCESS_PASSWORD` from the Vercel environment variables and redeploy. With it unset the gate is off: no redirects, `/<locale>/access` is a 404, and the `pa_access` cookie is no longer set (old ones are ignored). The gate only hides pages: the browser talks to Supabase directly with the publishable key, so the data was never behind it (RLS protects it). Then either delete the gate code and the privacy page's pa_access bullet (docs/copy-en.md sections 15 and 25), or keep the code for a later beta. Either way, consider restoring the link-prefetch skip in the `proxy.ts` matcher (`missing` on the `next-router-prefetch` and `purpose: prefetch` headers, see the comment there), which the gate had to remove so prefetches can't fetch pages around it.
- While the gate is on: changing the password signs everyone out of the gate (their cookie no longer matches). A wrong password only gets a 1-second pause; there is no real rate limit (no shared state between Vercel function calls), so use a long password.
