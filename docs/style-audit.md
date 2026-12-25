# Style audit: hard-coded visual styles (sweep checklist)

Snapshot by 4号, 2026-11-01, read-only. 1号 is installing the tweakcn theme and editing files at the same time, so line
numbers drift: search for the quoted class on or near the line. Nothing here was changed; this file is the only output.

Rule this list serves (CLAUDE.md, user decision 2026-11-01):
- Components take colours, borders, radius, shadows and fonts only from `app/globals.css` and shadcn variants.
- Nothing visual is hard-coded in a component.
- Icons may only change colour.
- The existing thick lines and the like go.

## How this was made

- `app/`, `components/` and `lib/` (`.ts` and `.tsx`) were scanned with patterns per kind. Comment lines are skipped.
- `components/ui/*` is not in the scan lists. Each of the 20 files was diffed instead against the current shadcn
  registry for this project's style (`radix-nova`, `components.json`), fetched from
  `https://ui.shadcn.com/r/styles/radix-nova/<name>.json` on 2026-11-01; see the components/ui section below.
- `app/globals.css` is the theme, so its token blocks are not listed. Only its custom rules outside the theme are
  listed, under "Theme colour outside globals.css".
- Not listed, because they are theme tokens or plain layout:
  - token colour classes (`bg-primary`, `text-muted-foreground`, `border-border` and so on);
  - `shadow`, `shadow-xs`, `shadow-sm` (theme `--shadow-*`);
  - `rounded-*` steps (theme `--radius`);
  - `font-heading` / `font-sans`;
  - spacing, size and `text-sm` to `text-6xl`.

  For context: `font-bold` appears 148 times in 51 files, and `text-4xl` to `text-6xl` 18 times. Whether headings stay
  that heavy and large is a design call, not a hard-coded value.

## Counts

| Kind | Lines | Hits | Files |
|---|---|---|---|
| 1. Thick borders (`border-2/4`, `border-x-2/4`, `outline-2`) | 156 | 156 | 55 |
| 2. Arbitrary or offset shadows (`shadow-[...]`) | 1 | 1 | 1 |
| 3. Press or translate effects (`hover:/active:/aria-expanded:` translate or `shadow-none`) | 12 | 34 | 12 |
| 4a. Arbitrary colour classes (`bg-[color-mix(...)]`) | 1 | 1 | 1 |
| 4b. Token overrides in a className (`[--primary:oklch(...)]`, `[--ring:...]`) | 5 | 8 | 5 |
| 4c. Colour literals in code (hex, `oklch(`) | 5 | 6 | 4 |
| 4d. Tailwind palette colours outside the tokens (`bg-red-500`, `text-white`, ...) | 0 | 0 | 0 |
| 5a. Arbitrary radii (`rounded-[...]`) | 0 | 0 | 0 |
| 5b. `font-black` / `uppercase` / `tracking-*` as a style | 86 | 107 | 36 |
| 5c. Arbitrary text size (`text-[11px]`) | 1 | 1 | 1 |
| 5d. Font family picked in a component (`font-mono`) | 3 | 3 | 3 |
| 6. Inline `style={{...}}` with visual values | 0 | 0 | 0 |
| 7a. Icon props other than colour (`strokeWidth` on lucide icons) | 10 | 10 | 10 |
| 7b. Thick strokes in inline SVG illustrations (`strokeWidth={4}`/`{6}`) | 47 | 47 | 13 |
| 8. Gradients, blur, glow | 0 | 0 | 0 |
| 9. components/ui files that differ visually from the registry | | | 14 of 20 |
| 10. Theme colours outside globals.css (lib/theme.ts and its 3 users, manifest, app icons, 2 map styles, 2 globals.css rules) | | | 7 sources |

Two shared style constants feed many components. Sweep them at the source:

- `components/header/styles.ts:4` (header buttons: border, press effect);
- `CARD` in `components/incoming-requests.tsx:72-74` (cards: `border-2 border-border shadow`).

## 1. Thick borders

Replace with the theme's 1px `border` (and `border-border` / `border-input`), or remove where the line is only
decoration. `border-dashed` boxes are listed through their `border-2`.

- `app/[locale]/browse/page.tsx`: 88 `border-2`; 109 `border-2`; 143 `border-2`; 174 `border-2`; 190 `border-2`
- `app/[locale]/changelog/page.tsx`: 27 `border-4`; 36 `border-4`; 41 `border-2`; 47 `border-2`
- `app/[locale]/check-email/page.tsx`: 26 `border-4`
- `app/[locale]/error.tsx`: 12 `border-4`
- `app/[locale]/forgot-password/page.tsx`: 16 `border-2`; 29 `border-4`
- `app/[locale]/item/[id]/edit/page.tsx`: 27 `border-4`
- `app/[locale]/item/[id]/page.tsx`: 57 `border-4`; 66 `border-t-2`; 93 `border-4`; 111 `border-2`; 127 `border-2`; 151 `border-2`; 194 `border-2`; 215 `border-2`; 226 `border-2`; 239 `border-2`; 268 `border-t-4`
- `app/[locale]/lending/new/page.tsx`: 31 `border-4`
- `app/[locale]/lending/page.tsx`: 61 `border-2`; 121 `border-2`; 149 `border-t-2`
- `app/[locale]/login/page.tsx`: 21 `border-2`
- `app/[locale]/messages/[loanId]/page.tsx`: 64 `border-2`; 65 `border-2`; 66 `border-2`
- `app/[locale]/messages/page.tsx`: 47 `border-2`; 93 `border-2`; 96 `border-2`; 98 `border-2`; 141 `border-2`; 162 `border-4`
- `app/[locale]/page.tsx`: 97 `border-b-4`; 103 `border-2`; 118 `border-2`; 144 `border-2`; 156 `border-4`; 168 `border-4`; 173 `border-2`; 189 `border-2`; 206 `border-2`
- `app/[locale]/profile/[id]/page.tsx`: 46 `border-4`
- `app/[locale]/profile/page.tsx`: 51 `border-2`; 55 `border-4`; 85 `border-4`; 103 `border-2`; 122 `border-b-2`; 124 `border-4`
- `app/[locale]/settings/page.tsx`: 40 `border-4`; 53 `border-4`; 56 `border-b-4`; 71 `border-4`; 72 `border-4`
- `app/[locale]/verify-failed/page.tsx`: 19 `border-4`
- `app/global-not-found.tsx`: 61 `border-4`; 68 `border-2`
- `components/area-map-loader.tsx`: 13 `border-4`
- `components/area-map.tsx`: 163 `[&_.maplibregl-ctrl-group]:border-2`
- `components/auth/access-form.tsx`: 27 `border-4`
- `components/auth/form-bits.tsx`: 60 `border-2`; 70 `border-2`
- `components/auth/login-form.tsx`: 14 `border-4`
- `components/auth/reset-password-form.tsx`: 13 `border-4`
- `components/avatar.tsx`: 6 `border-2`
- `components/feedback/feedback-trigger.tsx`: 13 `border-b-2`
- `components/header/category-nav.tsx`: 132 `border-2`; 160 `border-2`
- `components/header/header-link.tsx`: 22 `border-2`
- `components/header/header-search.tsx`: 36 `border-2`; 52 `border-s-2`
- `components/header/styles.ts`: 4 `border-2`
- `components/incoming-requests.tsx`: 72 `border-2`; 74 `border-2`; 248 `border-2`; 300 `border-t-2`; 446 `border-t-2`
- `components/item-card.tsx`: 16 `border-2`; 18 `border-b-2`
- `components/legal/legal-page.tsx`: 87 `border-4`; 88 `border-2`; 89 `border-2`; 167 `border-2`
- `components/list-form.tsx`: 330 `border-4`; 354 `border-4`; 401 `border-2`; 463 `border-4`; 503 `border-2`; 517 `border-2`; 570 `border-4`
- `components/locale-switcher.tsx`: 116 `border-2`; 118 `border-2`
- `components/messages/message-composer.tsx`: 95 `border-2`; 132 `border-2`
- `components/messages/thread-view.tsx`: 35 `border-4`; 44 `border-2`; 64 `border-2`; 82 `border-2`; 112 `border-t-2`; 148 `border-2`; 169 `border-2`
- `components/mobile/back-bar.tsx`: 58 `border-b-2`
- `components/mobile/bottom-nav.tsx`: 35 `border-t-2`; 49 `border-2`
- `components/mobile/mobile-top-bar.tsx`: 17 `border-b-4`; 30 `border-2`
- `components/mobile/onboarding.tsx`: 103 `border-2`; 115 `border-4`
- `components/my-listings.tsx`: 62 `border-2`; 81 `border-2`; 98 `border-t-2`
- `components/photo-picker.tsx`: 73 `outline-2`; 94 `border-2`
- `components/profile-stats.tsx`: 19 `border-2`
- `components/queue-list.tsx`: 78 `border-2`; 83 `border-2`; 100 `border-2`; 117 `border-2`; 144 `border-2`; 204 `border-2`; 236 `border-4`; 256 `border-2`
- `components/request-form.tsx`: 61 `border-2`; 71 `border-2`; 103 `border-2`; 164 `border-2`; 172 `border-2`
- `components/return-check.tsx`: 74 `border-2`; 90 `border-2`; 137 `border-2`; 144 `border-2`
- `components/search-form.tsx`: 19 `border-2`
- `components/settings/delete-account.tsx`: 81 `border-2`; 163 `border-2`; 199 `border-2`; 244 `border-2`
- `components/settings/device-prefs.tsx`: 22 `border-4`
- `components/settings/profile-form.tsx`: 130 `border-2`; 142 `border-2`
- `components/signup-form.tsx`: 21 `border-4`
- `components/site-footer.tsx`: 12 `border-t-4`
- `components/site-header.tsx`: 23 `border-b-4`; 37 `border-2`; 53 `border-b-4`
- `components/theme.tsx`: 70 `border-2`; 93 `border-2`; 152 `border-2`; 169 `border-4`; 186 `border-2`; 193 `border-2`

## 2. Arbitrary or offset shadows

- `components/mobile/bottom-nav.tsx`: 51 `shadow-[3px_3px_0_0_var(--border)]`

Use a theme shadow (`shadow-xs`/`shadow-sm`) or none.

## 3. Press or translate effects

The brutal "press into the shadow" effect. Remove both the translate and the `shadow-none` that goes with it.
`hover:translate-0` (city-picker, request-form) exists only to cancel the custom Button press inside the calendar; it
goes when Button is back to the registry default (section 9).

- `app/[locale]/browse/page.tsx`: 136 `data-active:shadow-none`
- `app/[locale]/messages/page.tsx`: 93 `hover:shadow-none hover:translate-x-px hover:translate-y-px`
- `components/city-picker.tsx`: 112 `hover:translate-0`
- `components/header/category-nav.tsx`: 160 `hover:shadow-none hover:translate-y-[calc(-50%+2px)]`
- `components/header/styles.ts`: 4 `aria-expanded:shadow-none aria-expanded:translate-x-0.5 aria-expanded:translate-y-0.5 hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5`
- `components/item-card.tsx`: 16 `hover:shadow-none hover:translate-x-1 hover:translate-y-1`
- `components/mobile/bottom-nav.tsx`: 49 `group-active:shadow-none group-active:translate-x-0.5 group-active:translate-y-0.5`
- `components/mobile/mobile-top-bar.tsx`: 30 `active:shadow-none active:translate-x-0.5 active:translate-y-0.5`
- `components/photo-picker.tsx`: 94 `hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5`
- `components/request-form.tsx`: 428 `hover:translate-0`
- `components/site-header.tsx`: 37 `hover:translate-x-0.5 hover:translate-y-0.5`
- `components/theme.tsx`: 70 `aria-expanded:shadow-none aria-expanded:translate-x-0.5 aria-expanded:translate-y-0.5 hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5`

## 4. Colours outside the tokens

**4a. Arbitrary colour class**

- `components/header/header-search.tsx`: 52 `hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_8%)]`

**4b. Token overrides in a className**

`[--ring:...]` swaps the focus ring colour on coloured bars. It is a token-to-token mapping, but it is still decided in
the component. The `oklch(...)` values on the home hero are raw colours: they re-create the old dark red band.
`[--cell-size:--spacing(...)]` is the calendar's own sizing variable (layout, not colour); keep it, or move it into the
ui component if the theme changes sizes.

- `app/[locale]/page.tsx`: 97 `[--ring:var(--primary-foreground)] dark:[--primary-foreground:oklch(0.96_0.006_255)] dark:[--primary:oklch(0.50_0.20_27)]`
- `components/mobile/mobile-top-bar.tsx`: 17 `[--ring:var(--primary-foreground)]`
- `components/request-form.tsx`: 465 `[--cell-size:--spacing(10)] md:[--cell-size:--spacing(9)]`
- `components/site-footer.tsx`: 12 `[--ring:var(--secondary-foreground)]`
- `components/site-header.tsx`: 23 `[--ring:var(--primary-foreground)]`

**4c. Colour literals in code**

- `app/[locale]/page.tsx`: 97 `oklch(`
- `app/manifest.ts`: 20 `#fffdf2`; 21 `#fffdf2`
- `components/listing/photos.ts`: 50 `#ffffff`
- `lib/theme.ts`: 17 `#1a1a2e #fffdf2`

`components/listing/photos.ts:50` is the white matte painted under a transparent photo before it is saved as JPEG. That
is image data, not UI: keep it.

**4d. Palette colours:** none outside `components/ui`. Inside `components/ui`, `dark:bg-black/70` on the dialog and
alert-dialog overlays is listed in section 9.

## 5. Typography as a style

**5a. Arbitrary radii:** none outside `components/ui`. The `rounded-[min(var(--radius-md),10px|12px)]` in `button.tsx`
is the registry default.

**5b. `font-black`, `uppercase`, `tracking-*`**

- `app/[locale]/browse/page.tsx`: 170 `font-black`; 203 `font-black uppercase`
- `app/[locale]/changelog/page.tsx`: 21 `font-black uppercase`; 41 `font-black`; 47 `font-black`; 52 `font-black`
- `app/[locale]/check-email/page.tsx`: 27 `font-black`
- `app/[locale]/error.tsx`: 13 `font-black uppercase`
- `app/[locale]/item/[id]/edit/page.tsx`: 26 `font-black uppercase`
- `app/[locale]/item/[id]/page.tsx`: 58 `uppercase`; 59 `font-black`; 87 `font-black`; 112 `font-black`; 129 `uppercase`; 130 `font-black`; 240 `font-black`; 271 `uppercase`; 272 `font-black`
- `app/[locale]/language/page.tsx`: 26 `font-black uppercase`
- `app/[locale]/lending/new/page.tsx`: 21 `font-black uppercase`
- `app/[locale]/lending/page.tsx`: 34 `font-black uppercase`; 69 `font-black`; 82 `font-black`
- `app/[locale]/messages/page.tsx`: 103 `font-black`; 152 `font-black uppercase`; 164 `font-black`
- `app/[locale]/page.tsx`: 158 `font-black uppercase`; 178 `font-black`; 186 `font-black`; 191 `font-black`; 207 `font-black`
- `app/[locale]/profile/[id]/page.tsx`: 49 `font-black`; 63 `font-black`
- `app/[locale]/profile/page.tsx`: 58 `font-black`; 85 `font-black`; 107 `font-black`; 128 `font-black`; 136 `font-black`; 144 `font-black`; 157 `font-black`
- `app/[locale]/queue/page.tsx`: 22 `font-black uppercase`
- `app/[locale]/settings/page.tsx`: 25 `font-black uppercase`; 41 `font-black`; 56 `font-black`
- `app/global-not-found.tsx`: 62 `font-black`; 63 `font-black uppercase`; 68 `uppercase`
- `components/auth/auth-shell.tsx`: 6 `font-black uppercase`
- `components/feedback/feedback-trigger.tsx`: 23 `font-black`
- `components/incoming-requests.tsx`: 419 `font-black`
- `components/item-card.tsx`: 28 `font-black`
- `components/legal/legal-page.tsx`: 147 `font-black`; 182 `font-black uppercase`
- `components/list-form.tsx`: 331 `font-black`; 439 `font-black`; 465 `font-black`; 470 `font-black`
- `components/locale-switcher.tsx`: 119 `font-black`
- `components/messages/thread-view.tsx`: 35 `font-black`; 48 `font-black uppercase`; 152 `font-black uppercase`
- `components/mobile/back-bar.tsx`: 69 `font-black`
- `components/mobile/mobile-top-bar.tsx`: 22 `font-black tracking-tight`
- `components/mobile/onboarding.tsx`: 119 `font-black`
- `components/my-listings.tsx`: 57 `font-black`
- `components/profile-stats.tsx`: 20 `uppercase`; 21 `font-black`
- `components/queue-list.tsx`: 75 `font-black`; 147 `font-black`; 148 `uppercase`; 151 `font-black uppercase`; 209 `font-black`; 237 `font-black uppercase`; 243 `font-black`
- `components/return-check.tsx`: 106 `font-black`; 140 `font-black`; 147 `font-black`
- `components/settings/delete-account.tsx`: 51 `font-black`; 198 `font-black`
- `components/settings/device-prefs.tsx`: 23 `font-black`
- `components/shelf.tsx`: 28 `font-black`
- `components/site-header.tsx`: 27 `font-black tracking-tight`; 37 `font-black uppercase`
- `components/theme.tsx`: 116 `font-black`; 170 `font-black`; 196 `font-black`

**5c. Arbitrary text size**

- `components/mobile/bottom-nav.tsx`: 49 `text-[11px]`

**5d. Font family chosen in a component**

`font-mono` is a theme token, but using it for the brand and tab labels is the old look's choice.

- `components/mobile/bottom-nav.tsx`: 49 `font-mono`
- `components/mobile/mobile-top-bar.tsx`: 23 `font-mono`
- `components/site-header.tsx`: 28 `font-mono`

`app/fonts.ts` now loads only Quicksand (1号's change, already in this snapshot), and the theme's `--font-mono` is
`Courier New`. So these three would render the labels in Courier New.

## 6. Inline style objects

None. No `style={{...}}` and no `CSSProperties` in `app/`, `components/` or `lib/` outside `components/ui`. The only
style writes are `components/area-map.tsx:141,144` (`canvas.style.cursor`), which is behaviour, not looks.

## 7. Icons and strokes

**7a. lucide icons with a changed stroke** (rule: icons may only change colour; drop `strokeWidth`)

- `app/[locale]/lending/page.tsx`: 39 `<Plus> strokeWidth={3}`
- `app/[locale]/page.tsx`: 120 `<Search> strokeWidth={2.5}`
- `components/avatar.tsx`: 7 `<User> strokeWidth={2.5}`
- `components/header/category-nav.tsx`: 164 `<Icon> strokeWidth={2.5}`
- `components/header/header-search.tsx`: 54 `<Search> strokeWidth={2.5}`
- `components/locale-switcher.tsx`: 122 `<Check> strokeWidth={3}`
- `components/mobile/back-bar.tsx`: 66 `<ArrowLeft> strokeWidth={2.5}`
- `components/mobile/bottom-nav.tsx`: 55 `<Icon> strokeWidth={current ? 3 : 2}`
- `components/mobile/mobile-top-bar.tsx`: 32 `<ListOrdered> strokeWidth={2.5}`
- `components/site-header.tsx`: 39 `<Handshake> strokeWidth={2.5}`

**7b. Inline SVG illustrations with thick outlines**

These are drawings, not icons. Their 4px and 6px outlines are the "thick lines" look. Decide whether to thin them
(for example to 2) or keep them. `frame.tsx:22` sets `strokeWidth={6}` on the outer `<svg>`, so it applies to
every illustration that uses the frame.

- `components/illustrations/cameras.tsx`: 18 `<circle> strokeWidth={4}`; 19 `<path> strokeWidth={4}`
- `components/illustrations/empty-search.tsx`: 36 `<circle> strokeWidth={4}`
- `components/illustrations/frame.tsx`: 22 `<svg> strokeWidth={6}`
- `components/illustrations/games.tsx`: 23 `<line> strokeWidth={4}`; 24 `<line> strokeWidth={4}`; 37 `<circle> strokeWidth={4}`; 38 `<circle> strokeWidth={4}`; 39 `<circle> strokeWidth={4}`; 40 `<circle> strokeWidth={4}`; 41 `<circle> strokeWidth={4}`
- `components/illustrations/gear-generic.tsx`: 17 `<rect> strokeWidth={4}`; 18 `<line> strokeWidth={4}`; 19 `<path> strokeWidth={4}`; 22 `<circle> strokeWidth={4}`; 23 `<line> strokeWidth={4}`; 24 `<line> strokeWidth={4}`
- `components/illustrations/hand-tools.tsx`: 25 `<line> strokeWidth={4}`; 26 `<line> strokeWidth={4}`
- `components/illustrations/hero.tsx`: 10 `<path> strokeWidth={4}`; 21 `<path> strokeWidth={4}`; 22 `<rect> strokeWidth={4}`
- `components/illustrations/music.tsx`: 23 `<line> strokeWidth={4}`; 24 `<line> strokeWidth={4}`; 25 `<line> strokeWidth={4}`
- `components/illustrations/onboarding.tsx`: 15 `<path> strokeWidth={4}`; 54 `<path> strokeWidth={4}`; 57 `<circle> strokeWidth={4}`; 58 `<path> strokeWidth={4}`; 76 `<path> strokeWidth={4}`; 77 `<path> strokeWidth={4}`; 78 `<rect> strokeWidth={4}`; 81 `<path> strokeWidth={4}`
- `components/illustrations/sports.tsx`: 23 `<path> strokeWidth={4}`; 39 `<path> strokeWidth={4}`
- `components/illustrations/step-browse.tsx`: 13 `<path> strokeWidth={4}`; 14 `<circle> strokeWidth={4}`; 15 `<path> strokeWidth={4}`; 16 `<rect> strokeWidth={4}`; 17 `<path> strokeWidth={4}`; 18 `<rect> strokeWidth={4}`; 19 `<path> strokeWidth={4}`; 20 `<circle> strokeWidth={4}`; 21 `<path> strokeWidth={4}`; 44 `<polygon> strokeWidth={4}`
- `components/illustrations/step-queue.tsx`: 13 `<path> strokeWidth={4}`
- `components/illustrations/step-return.tsx`: 16 `<path> strokeWidth={4}`

## 8. Gradients, blur, glow

None outside `components/ui`. Inside, the registry's own `backdrop-blur-xs` on dialog overlays is default; leave it.

## 9. components/ui: differences from the shadcn registry (`radix-nova`)

Identical: `label`, `popover`, `separator`.

Install-time changes only, not customisations; keep them:

- `card`, `input-group`: `cn-font-heading` became `font-heading`, and the import paths changed.

The other files carry visual customisations. Some differences recur across files:

- RTL logical properties (`ps-/pe-/end-/ms-`, `text-start`, `rtl:` flips) are deliberate and not visual; keep them.
- So are translated strings (`t("Close")` in `dialog`).
- So is lucide in place of `IconPlaceholder`.

| File | Visual customisation to remove (registry value in brackets) |
|---|---|
| `button.tsx` | Base: `border-2 border-border shadow-xs font-bold uppercase tracking-wide hover:translate-x-px hover:translate-y-px hover:shadow-none` (`border border-transparent font-medium`). `outline`: dropped the registry `dark:border-input dark:bg-input/30 dark:hover:bg-input/50`. `link`: added `underline shadow-none`. Sizes: `default h-11 md:h-10 px-4`, `sm h-11 md:h-10`, `lg h-12 px-6 text-base`, `icon size-11 md:size-10`, `icon-sm size-11 md:size-10`, `icon-lg size-12` (registry `h-8`, `h-7`, `h-9`, `size-8`, `size-7`, `size-9`). |
| `badge.tsx` | `h-7 border-2 border-border px-2.5 text-sm font-bold`, svg `size-3.5` (`h-5 border border-transparent px-2 text-xs font-medium`, svg `size-3`). |
| `input.tsx` | `h-11 border-2`, `dark:disabled:bg-muted`; the registry `dark:bg-input/30` is missing (`h-8 border`, `dark:disabled:bg-input/80`). |
| `textarea.tsx` | `border-2`, `dark:disabled:bg-muted`; `dark:bg-input/30` missing (`border`). |
| `select.tsx` | Trigger `border-2`, `text-base md:text-sm`, heights `h-11 md:h-10` / `h-11 md:h-9`; `dark:bg-input/30 dark:hover:bg-input/50` missing (`border text-sm`, `h-8` / `h-7`). Content: the registry `cn-menu-target cn-menu-translucent` was dropped. Items: `text-base md:text-sm`. |
| `command.tsx` | Search input `h-11! md:h-10! border-2 border-input bg-background` (`h-8! border-input/30 bg-input/30`). |
| `dialog.tsx` | Phone bottom sheet with `max-md:border-t-4 max-md:border-border`, `shadow`, `max-md:rounded-t-xl`; the registry `ring-1 ring-foreground/10` was dropped. Overlay `dark:bg-black/70`, an extra colour outside the tokens. The bottom-sheet layout itself is a product choice; the `border-t-4` and the overlay colour are the visual part. |
| `alert-dialog.tsx` | Same as dialog: `max-md:border-t-4 max-md:border-border`, `shadow`, ring dropped, overlay `dark:bg-black/70`. |
| `dropdown-menu.tsx` | Content and sub-content `border-4 border-border p-1.5 shadow` (`ring-1 ring-foreground/10 shadow-md`/`shadow-lg cn-menu-target cn-menu-translucent p-1`). Items, checkbox and radio items, sub-trigger: `min-h-10 border-2 border-transparent font-bold focus:border-border` (plus `data-open:border-border` on the sub-trigger). Label `text-sm font-black text-foreground` (`text-xs font-medium text-muted-foreground`). Separator `h-0.5 my-1.5` (`h-px my-1`). |
| `calendar.tsx` | Day button `border-2 border-transparent font-bold normal-case tracking-normal shadow-none hover:translate-0 hover:border-border data-[selected-single=true]:border-border` (`border-0 font-normal`). Most of it exists to undo the custom Button base; it goes with it. The registry `cn-calendar-*` classes were dropped. |
| `checkbox.tsx`, `radio-group.tsx` | The registry `dark:bg-input/30` is missing. |
| `switch.tsx` | The registry `dark:data-unchecked:bg-input/80` (track) and `dark:data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground` (thumb) are missing. The added `rtl:` translate is deliberate; keep it. |
| `tabs.tsx` | The registry `dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground` is missing. |
| `tooltip.tsx` | RTL only (`pe-1.5`): no visual change. |

Notes:

- The missing `dark:*` classes were already absent at the first commit (9089237). Either they were removed by hand
  before that commit, or the registry added them since. Either way, re-adding them from the registry restores the
  default dark look of the new theme.
- Decision needed: the larger heights (`h-11` = 44px) on button, input, select and command were made for touch
  targets on phones. They are sizes, not colours or borders. Keep them as a deliberate accessibility choice, or go
  back to the registry heights? The user's "strictly follow" rule does not say.

## 10. Theme colours outside globals.css

These still carry the old brand red (`#ff3333`) or old values. Derive them from the new theme's `--primary` and
`--background`, or set them to the new values.

- `lib/theme.ts:17`: `THEME_COLOR = { light: "#ff3333", dark: "#bb0916" }`. It is used by:
  - `THEME_SCRIPT` (the theme-color meta added before the first paint);
  - `applyTheme()`;
  - `app/[locale]/layout.tsx:50-52` (`viewport.themeColor`);
  - `app/global-not-found.tsx:23-25`.

  The comment there says "the top bar's red (--primary in globals.css)"; it needs the new primary or background.
- `app/manifest.ts:20-21`: `background_color: "#ffffff"`, `theme_color: "#ff3333"`.
- `public/icon.svg`: `fill="#ff3333"`, `#ffff00` (3 times), `#0066ff`, black and white, and `stroke="#000"` outlines.
  This is the old neo-brutalist mark. `public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`,
  `apple-touch-icon.png` and `app/favicon.ico` are its renders. Not code, but they are the installed-app look.
- `public/map-style-light.json` (8 distinct hex colours) and `public/map-style-dark.json` (9). MapLibre can't read CSS
  variables, so the map's own `places-*` layers have hard-coded colours:
  - circles `#ff3333` with a black (light) or `#eff2f6` (dark) stroke of width 3;
  - text `#2f3338` / `#adb9c8`, halos `#f4f5f7` / `#0e141d`.

  To follow the theme, `components/area-map.tsx` would have to read the computed `--primary` / `--foreground` /
  `--background` and set those paint values. The base map colours (water, roads) are OpenFreeMap's.

  **Resolved 2026-12-20:** both style files are gone. `components/map-kit.ts` (`baseStyle`) builds the whole base map
  from the theme tokens on every style build, light and dark (the land is the background, parks and woods the accent,
  water chart-4, the main roads the secondary, the streets the card, the labels the text colours). Every tint is a mix
  of two tokens.
- `app/globals.css` custom rules outside the theme blocks (line numbers as of this snapshot):
  - `258`: `--bottom-nav-h: calc(4rem + 2px + ...)`. The `2px` is the bottom bar's `border-t-2`, so change both together.
  - `277`: `letter-spacing: -0.03em` on the bottom-bar labels in other languages. It was tuned for the old mono font
    and needs re-checking with Quicksand.
  - The old dark-only red top-bar override (`.dark :is([data-mobile-top], header)` with `oklch` values) is already
    gone in this snapshot. Its twin in a className is still at `app/[locale]/page.tsx:97` (section 4b).

## Not covered or not verified

- Rendering: nothing was run in a browser. Some `border-2` lines may be structural dividers (`border-t-2`,
  `border-b-2` between sections) rather than decoration; they are still listed because the rule removes thick lines.
- Class names built at runtime from parts (template strings joining variables) are only caught where the literal is on
  the scanned line.
- `docs/` (copy and design docs mentioning neo-brutalism, for example `docs/PROJECT.md`) is out of scope of this
  code list; it may need wording updates.

---

## After the theme switch (re-scan, 2026-11-01)

Same scan, run after 1号 reported the theme switch and the sweep. Read-only; line numbers as of this run.

| Kind | Before | After | Left over |
|---|---|---|---|
| 1. Thick borders | 156 | 0 | none |
| 2. Offset shadows | 1 | 0 | none |
| 3. Press or translate effects | 34 | 0 | none |
| 4a. Arbitrary colour classes | 1 | 0 | none outside `components/ui` (the `color-mix` on Button `secondary` hover is the registry's own) |
| 4b. Token overrides in a className | 8 | 2 | `components/request-form.tsx:465` `[--cell-size:...]`, calendar sizing; keep |
| 4c. Colour literals | 6 | 5 | `app/manifest.ts:21-22` `#fffdf2` twice; `lib/theme.ts:17` `#fffdf2` / `#1a1a2e`; `components/listing/photos.ts:50` `#ffffff`. The first four equal the theme's `--background` (light `oklch(0.9926 0.0146 98.2779)` = `#fffdf2`, dark `oklch(0.2284 0.0384 282.9324)` = `#1a1a2e`), so they are copies that will drift if the theme changes. `components/area-map.tsx:60-69` builds `rgba(...)` strings from the computed tokens at runtime: derived, not hard-coded. |
| 5b. `font-black` / `uppercase` / `tracking-*` | 107 | 0 | none |
| 5c. Arbitrary text size | 1 | 0 | none |
| 5d. `font-mono` | 3 | 0 | none |
| 6. Inline style objects | 0 | 0 | none |
| 7a. Lucide `strokeWidth` | 10 | 0 | none |
| 7b. Illustration strokes | 47 | 47 | kept, by the user's decision (colours only for now) |

### Hard-coded looks that moved into another form

These pass the class scan but still restyle shadcn components from the outside, which the rule forbids ("only theme
tokens and shadcn variants").

1. **`CARD` overrides the registry Card.** It is `"rounded-lg border border-border shadow-sm ring-0"`, defined twice:
   `components/incoming-requests.tsx:72` and `app/[locale]/lending/page.tsx:121`. The registry Card is
   `rounded-xl ... ring-1 ring-foreground/10` with no border and no shadow. It is used at
   `app/[locale]/lending/page.tsx:127`, `components/incoming-requests.tsx:231`, `:431` and
   `components/my-listings.tsx:79`.
2. **Other overrides of Card and Dialog:**
   - `components/item-card.tsx:19` `group-hover:shadow-md`;
   - `app/[locale]/page.tsx:196` Card `bg-secondary text-secondary-foreground`;
   - `components/mobile/onboarding.tsx:92` DialogContent `bg-background max-md:rounded-none max-md:border-t-0`;
   - CardFooter `bg-muted border-t border-border` (registry `bg-muted/50 border-t`) at
     `app/[locale]/lending/page.tsx:149`, `components/my-listings.tsx:98`, `components/incoming-requests.tsx:300`
     and `:446`.
3. **Default buttons recoloured by className instead of using a variant.**
   - `bg-background text-foreground` at `components/list-form.tsx:337`, `:342`, `:585`,
     `components/request-form.tsx:184`, `:419` and `app/[locale]/item/[id]/page.tsx:228` (`bg-background`).
     Use `variant="outline"` or `variant="ghost"` instead.
   - `components/city-picker.tsx:104`: `bg-transparent hover:bg-transparent font-normal`.
   - `components/queue-list.tsx:302`: the `link` button recoloured `text-accent-foreground` /
     `text-destructive-foreground`.
4. **Note, not a finding (the user keeps the 44px heights): they are not only inside the size variants.** The
   report said "only inside the component size variants", but
   `min-h-11 md:min-h-10` is still passed to SelectTrigger, SelectItem, Input, Label and Button. That is 21 places:
   - `components/list-form.tsx:365`, `:370`, `:384`, `:389`, `:440`, `:442`, `:444`, `:445`, `:446`, `:471`;
   - `components/request-form.tsx:419`, `:478`, `:483`, `:497`, `:502`;
   - `components/city-picker.tsx:104`, `components/photo-picker.tsx:93`, `components/report-button.tsx:67`,
     `components/check-field.tsx:34`.

   Also: `app/[locale]/item/[id]/page.tsx:274` `min-h-12` on a Button; `TAB` in `app/[locale]/browse/page.tsx:137`
   (`min-h-11 px-4 text-base`, on two TabsTriggers at `:90-91`); and `components/ui/dropdown-menu.tsx`, where
   `min-h-10` was added to the items (lines 75, 97, 141, 228).

### components/ui against radix-nova (after)

Only the intended differences remain:
- RTL logical properties and `rtl:` flips;
- `t("Close")`;
- Lucide in place of `IconPlaceholder`;
- the `cn-*` install transforms;
- the dark `*` classes are back;
- the phone bottom sheet in `dialog` / `alert-dialog` (with `motion-reduce:animate-none`; `ring-1` and the overlay are
  back to the registry);
- the 44px sizes in `button` (`h-11` / `h-12` / `size-11` / `size-12`), `input` (`h-11`), `input-group` (`h-11`),
  `select` (`h-11 md:h-10`, `h-11 md:h-9`, and `text-base md:text-sm` on trigger and items) and `command`
  (`h-11! md:h-10!`).

Two extras that were not in the list:
- `min-h-10` on the dropdown-menu items;
- `text-base md:text-sm` on the select trigger and items. It is probably meant to stop iOS zooming in on 16px
  fields; worth confirming.

### Contrast (WCAG 2, computed from the oklch tokens in `app/globals.css`)

This was re-checked after 1号's token fix: in the light theme, `--primary-foreground` and `--accent-foreground` are
now `oklch(0.3211 0 0)`, the same as `--foreground`.

| Pair (light theme) | Before the fix | Now | Needed |
|---|---|---|---|
| foreground on `--primary` (default Button, Badge, active chips, own message bubbles, calendar day, checked checkbox / radio / switch) | 2.78 (white) | **4.55** | 4.5 text / 3 UI |
| the same on hover (`hover:bg-primary/80` over the background) | 2.30 | **5.49** | 4.5 |
| foreground on `--accent` (info boxes, focused menu and select items, the queue box's link) | 2.01 (white) | **6.28** | 4.5 |
| `--primary` as an icon colour on the background (`components/locale-switcher.tsx:125` check, `components/mobile/bottom-nav.tsx:54` current-tab icon) | 2.72 | 2.72 | 3 for meaningful icons. Both sit next to text that carries the meaning (the language name with `aria-current`, the tab label in `text-foreground`), so they are decorative; not a finding. |
| `--destructive` text on the background (`text-destructive`, 29 places) | 3.21 | **3.21** | 4.5 |
| Button `destructive` (`text-destructive` on `bg-destructive/10`), `components/settings/delete-account.tsx:168`, `:249` | 2.85 | **2.85** | 4.5 |
| white on `--destructive` (`--destructive-foreground` unchanged) | 3.27 | **3.27** | 4.5 |
| focus ring `ring-ring/50` over the background / `border-ring` | 1.66 / 2.72 | **1.66 / 2.72** | 3 |
| a focus shown only as a `bg-muted` tint | 1.12 | **1.12** | 3 |
| `--muted-foreground` on `--muted` | 4.28 | 4.28 | 4.5; only met while a profile row is focused (see below) |

Dark theme: unchanged, and passing, except white-equivalent text on destructive (2.98).

Still failing in the light theme, with where:

1. **`text-destructive` on the background (3.21).** 29 places in `app/` and `components/`: form errors and warnings.
   The two destructive buttons in `components/settings/delete-account.tsx:168`, `:249` reach 2.85.
2. **White on destructive (3.27; 2.98 in dark).**
   - `components/legal/legal-page.tsx:87` (draft box, bold body text);
   - `components/queue-list.tsx:236` (last-call box) and its link at `:302`, which is overridden to
     `text-destructive-foreground`;
   - `components/settings/delete-account.tsx:196`;
   - `app/[locale]/settings/page.tsx:56`, a 24px bold heading. It passes the large-text 3:1 in light but not in dark.
3. **Focus indicators.**
   - Every registry control uses `focus-visible:ring-3 ring-ring/50` plus `border-ring` with the primary colour:
     1.66:1 for the halo and 2.72:1 for the border.
   - Three custom elements show focus only as a `bg-muted` tint (1.12:1 light, 1.13:1 dark) with `outline-none`, so a
     keyboard user can barely see where focus is:
     - `app/[locale]/profile/page.tsx:121` (the Messages, Queue, Settings and Language rows);
     - `components/mobile/back-bar.tsx:64` (the back button);
     - `components/feedback/feedback-trigger.tsx:13` (the "me" row).

   On the profile rows, the `text-muted-foreground` descriptions also drop to 4.28 while the row is focused.

Fixing these is theme-level work in `app/globals.css`, not component overrides:
- a darker light `--destructive` (or a dark `--destructive-foreground`);
- a stronger `--ring`;
- a ring in place of the `bg-muted`-only focus on the three custom rows.

Accessible names: the bottom tab bar (`nav aria-label="Main"`; each tab is a link with a visible label and
`aria-current`), the category chips and the browse chips (links with text, `aria-current` on the active one, inside
`nav aria-label="Categories"`) all keep their names. Decorative icons are `aria-hidden`.
