# SVG sources

## Illustrations (`components/illustrations/`)
All drawn from scratch for this project as inline React SVG components (no third-party artwork, clip art or icon sets copied in). They share one frame (`frame.tsx`): 200x150 viewBox, 6px black outlines, flat fills from theme tokens only (`fill-chart-1..5`, `fill-background`, `fill-muted`, `fill-foreground`).

| File | Subject | Source |
|---|---|---|
| hand-tools.tsx | wrench, screwdriver, hammer | original |
| cameras.tsx | mirrorless camera | original |
| camping.tsx | tent and pine tree | original |
| games.tsx | game controller and die | original |
| music.tsx | acoustic guitar | original |
| sports.tsx | badminton rackets and shuttlecock | original |
| kitchen.tsx | pot with lid and steam | original |
| party.tsx | bunting, folding table, cake | original |
| gear-generic.tsx | box with tag (fallback for unknown categories) | original |
| hero.tsx | lending counter with a tent, toolbox and camera | original |
| step-browse.tsx / step-queue.tsx / step-borrow.tsx / step-return.tsx | How it works steps (step-borrow: two figures passing a box, no hands) | original |
| empty-queue.tsx | empty queue barrier | original |
| empty-search.tsx | empty shelf with magnifying glass | original |

## Logo (`components/brand/lanaut-logo.tsx`)
The Lanaut logo: the owner's own drawing of the wordmark "Låna ut" (yellow letterforms and a bar under them on a coral block with two large and two small rounded corners), given as a PNG on 2026-12-25 and redrawn as SVG paths on its original 1028x514 grid (straight edges measured from the PNG, corners fitted as cubic curves; approved by the owner as redrawn, 2026-12-25). Colours from the theme only: the block is `fill-primary`, the letters and the bar `fill-secondary`, with `theme-light` on the root so it keeps the light colours in dark mode. Used in the desktop header (36px high) and the phone top bar (32px high). The site's text name is "Lanaut" (one word, no å); the logo keeps the drawing's letterforms. No third-party artwork.

## App icon (`public/icon.svg`, `public/icon-maskable.svg`)
Original, from the logo above: its own "L", the ring and the first "a" ("Lå"), scaled 1.2 times, because the full wordmark can't be read at 16 to 32px. `public/icon.svg` sets them on the logo's block shape with transparent corners: the SVG favicon, and rendered to `app/favicon.ico` (16/32/48), `public/icon-192.png` and `public/icon-512.png`. `public/icon-maskable.svg` is the same mark on a full-bleed square, the letters inside the central 80% circle so maskable crops never cut them: rendered to `public/icon-maskable-512.png` and `public/apple-touch-icon.png` (opaque, 180). Both are rendered by `scripts/generate-icons.tsx` (next/og, no extra packages). Colours: the light theme's primary and secondary as hex (an icon file can't read the site's CSS). It replaced the 2026-10 carton icon on 2026-12-25. No third-party artwork.

## Onboarding illustrations (`components/illustrations/onboarding.tsx`)
Queue with a "48" badge, cracked box with a price tag, chat bubble with a shield and an envelope with a padlock: original, same frame and rules as above. Screen 1 reuses `hero.tsx`.

## Icons
`lucide-react` npm package (ISC license), used as a dependency; no icon SVG is copied into the repo.

## Phone tab bar icons (`components/mobile/tab-icons.tsx`)
Home (a house whose window lights up), Lending (a box held out on an open hand), Messages (a speech bubble with three dots) and Me (a head and shoulders): drawn from scratch for this project in Lucide's line style (24 grid, 2px round strokes) so they sit with the Lucide icons elsewhere; no third-party artwork. `currentColor` only. The owner's exception to the light-theme rule for our own SVGs (CLAUDE.md): they follow the current theme, and each plays a short animation of its own when its tab is tapped (globals.css, Bottom nav).

| Icon | Source |
|---|---|
| home | original |
| lending | original |
| messages | original |
| me | original |
