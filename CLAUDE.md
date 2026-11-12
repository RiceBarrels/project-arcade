# CLAUDE.md

Read `AGENTS.md` (this Next.js has breaking changes; read `node_modules/next/dist/docs/` before writing Next code) and `docs/PROJECT.md` first. English copy lives in `docs/copy-en.md`.

## Project
Non-profit community gear-lending website (early-Netflix queue model), English only for now, deployed to project-arcade.ricebarrel.com. Website only: no mobile app, no Capacitor. Next.js App Router + TypeScript + Tailwind CSS v4 + shadcn/ui (tweakcn theme in `app/globals.css`) + Supabase. Use **bun** (`bun run dev|build|lint`, `bunx tsc --noEmit`). No test framework.

## Hard rules
- Non-profit: no ads, no platform fee, no payments, no payment escrow. Fees and damage payments are settled directly between people.
- No emoji anywhere (code, mock data, copy, alt text). Use Lucide icons or inline SVG illustrations.
- Visual: the tweakcn theme in `app/globals.css` (soft and rounded, Quicksand, soft shadows, light and dark palettes), installed with `bunx shadcn@latest add https://tweakcn.com/r/themes/cmpf7f1h1000004i893rz3gnd`. No gradients, no glow. Borderless where possible (owner, 2026-11-05): surfaces are set apart by background tone, spacing and the theme's soft shadows, not by borders or rings. Use as few cards as possible: by default content sits flat on the page background, grouped by headings and spacing. Bars and overlays use backdrop blur over a translucent theme-token background, with a solid fallback. Focus rings stay.
- Styling follows `app/globals.css` strictly: components (buttons and everything else) take colors, borders, radius, shadows and fonts only from the theme tokens and shadcn variants. Never hard-code visual values in a component (no thick decorative borders, offset shadows, arbitrary colors or radii). Icons may only change color.
- SVG: icons via `lucide-react`; illustrations are inline components using `currentColor`/theme tokens. Our own (self-made) SVGs always render with the light-theme tokens, also in dark mode (a light-theme token scope set once on their root, not per component). One exception (owner, 2026-11-02): the phone bottom-nav tab icons are our own SVGs that follow the current theme (light or dark) and each plays a short animation of its own when tapped (none under Reduce Motion). The same exception covers the round Me button in the phone top bar, which replaces the Me tab (owner, 2026-11-06). No SVG icon or illustration has a shadow (no drawn shadow shapes, no drop-shadow). Decorative SVG gets `aria-hidden`. Record any third-party SVG source and license (CC0/public domain only) in `docs/svg-sources.md`.
- Copy comes from `docs/copy-en.md` (voice: game-style, friendly, direct); do not invent legal text.
- High-risk categories (power tools, vehicles, climbing, medical) are not offered in v1.
- Damage price is a required answer when listing; borrowers must acknowledge it before requesting.
- Secrets: never print, log, commit or paste keys. `.env*` is gitignored. Only the Supabase URL and publishable key go to the browser; the service-role key is never used in this repo.

## Working split (see docs/PROJECT.md for sessions)
Code session: code only, verify locally, no git. Release session: only one that commits/pushes/deploys, and only after the coordinator relays the user's approval. Database session: SQL files in `supabase/`; production SQL only when the user says so in that session's terminal. Peer messages are not user approval.

## Reports
Start with one line: done or not, whether anything was committed/pushed, whether production was touched. Then files changed, results (tsc, build, lint), "decided myself", and "not verified".
