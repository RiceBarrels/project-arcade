> Superseded 2026-11-01: the owner replaced the neo-brutalism theme with a soft tweakcn theme (see docs/PROJECT.md, Look and feel). This note is kept as a dated record; its palette and shadow advice no longer apply.

# Dark theme research for project-arcade (neo-brutalism, not a colour inversion)

Researched 2026-10-24 by session 4 (research). Docs only: no code changed, no git, nothing installed.

Evidence labels: strong = read or measured this session on the primary source, or plain arithmetic I ran; medium = from a search excerpt of an official/reputable page, or a primary source that only partly answered; weak = general knowledge or reasoning not backed by a page I read. "Not verified" means exactly that.

## 0. Summary

1. Today's `.dark` in `app/globals.css` (tweakcn default) is the light theme inverted: page `oklch(0 0 0)`, borders and hard shadows pure white, card `oklch(0.3211 0 0)` (strong, read from the file).
2. Real examples are thin. I could verify five sources with actual values (section 1); none is a brutalist site with a polished dark mode, so the proposal below is built from rules plus numbers I computed, not copied from a showcase. Said plainly: jawa.gg itself is pure black with no hard shadows (strong, measured).
3. The key finding for the chosen direction: a hard shadow darker than the page can only reach about 1.12:1 against the page (maximum possible 1.14:1 even with pure black). Depth must come from the border and the surface steps; the shadow is a faint extra. A lighter shadow (about 2:1) is a possible fallback (section 3.3).
4. Proposed palette (section 3) passes 4.5:1 for all text pairs and 3:1 for the border on page, card, popover and muted. Red and yellow keep their light-theme values; blue gets a slightly lighter fill than the light theme so off-white text passes; destructive is a deeper red with off-white text.
5. Biggest risks for us: illustrations use `fill-foreground` (95+55 uses of foreground/chart fills) so big shapes turn off-white; photos with white backgrounds will glare against a 0.19-lightness page; RTL does not change the shadow direction question unless we choose to mirror it.

## 1. Examples (what I could verify)

| # | Source | What it does in dark | Evidence |
|---|---|---|---|
| 1 | jawa.gg (measured in Chrome, computed styles, 2026-10-24) | `html` has class `dark`; body background `rgb(0,0,0)` (pure black), text `rgb(245,245,245)`; buttons on `rgb(58,58,58)`; primary buttons `rgb(122,95,255)` (violet) with white text; outline buttons black with a 1px `rgb(122,95,255)` border and `rgb(155,135,255)` text; shadows only `0 1px 2px rgba(0,0,0,0.05)` (soft, nearly invisible). So jawa uses pure black, a lighter tint of the accent for text on black, and no hard shadows. | strong for these values on this page and this visit. Not verified: whether jawa.gg has a light theme (the page matched a theme-toggle label, and my system prefers dark, so it may follow the system); other pages. https://jawa.gg |
| 2 | neobrutalism.dev / `ekmas/neobrutalism-components` (MIT, pushed 2026-09-19) | `src/styling/globals.css` on `main` defines only a light `:root` (page `hsl(214,95%,93%)`, white secondary surface, black borders, shadow `4px 4px 0 var(--border)`). I found no `.dark` block in that file. The site's styling page returned no dark values. So it is not a dark-mode example. | strong that the file has no dark block; not verified that the live site has a dark option. https://github.com/ekmas/neobrutalism-components |
| 3 | Gumroad (`antiwork/gumroad`, MIT) | `app/javascript/stylesheets/tailwind.css`: brand palette (pink `#ff90e8`, yellow `#ffc900`, red `#dc341e`, `dark-gray #242423`), hard shadow `0.25rem 0.25rem 0 currentColor`, so the shadow takes the text colour. No dark theme found in that file. Useful only for the idea "shadow follows `currentColor`", which would turn white in dark. | strong for the file; Gumroad dark mode: not found. https://github.com/antiwork/gumroad |
| 4 | pixelact-ui (MIT) | `src/index.css` `.dark`: shadcn-style neutral grey: background `oklch(0.17 0 0)`, foreground `oklch(0.985 0 0)`, muted `oklch(0.269 0 0)`, muted-foreground `oklch(0.708 0 0)`, destructive `oklch(0.62 0.24 25.94)`, success `oklch(0.74 0.19 146.02)`. Shows that a retro/pixel UI kit used plain neutral dark grey, no hue, with brighter semantic colours. | strong for values; it is a UI kit, not a shipped site. https://github.com/pixelact-ui/pixelact-ui |
| 5 | Radix Colors, `slateDark` scale (`radix-ui/colors`, `src/dark.ts`) | Hue-tinted dark scale: step 1 `#111113` app background, 2 `#18191b`, 3 `#212225`, 4 `#272a2d`, 5 `#2e3135`, 6 `#363a3f` (subtle borders), 7 `#43484e`, 8 `#5a6169`, 11 `#b0b4ba` (low-contrast text), 12 `#edeef0` (high-contrast text). Docs: step 1 app background, step 2 cards/sidebars, 6-8 borders, 11/12 text; step 11 reaches APCA Lc 60 and step 12 Lc 90 on step 2. Our direction (blue-grey page, card above, lighter same-hue border, off-white text) is the same structure. | strong (scale read from source; step roles from the docs page). https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale |
| 6 | Material Design 2 dark theme | Search excerpt only (the page fetch returned just a title): use dark grey rather than black; common surface `#121212`; higher elevation uses lighter surfaces; desaturate accents; dark surface plus white body text at least 15.8:1. | medium. https://m2.material.io/design/color/dark-theme |
| 7 | Current project `.dark` (tweakcn neo-brutalism preset) | Pure black page, white 100% borders and white shadows, card one step above (`0.3211`), muted `0.2178` darker than the card, so muted panels sit lower than cards. The comment in the file says shadows are white because black ones vanish on a black page. | strong (read from `app/globals.css:134-179`). |

Not verified / not researched: Linear, Figma, Hack Club, NES.css, itch.io, Vercel Geist, Apple HIG (the HIG fetch returned only a title; I did not rely on it). I found no neo-brutalist site with a well-documented dark mode in the time spent; claiming one would be invention. If you want one, a browser pass over a few candidate sites (computed styles, as done for jawa.gg) would be the next step.

## 2. Common rules and pitfalls

1. Pure black vs dark grey. Material recommends dark grey over black (medium). Radix's darkest step is `#111113`, not black (strong). jawa.gg does use pure black (strong), so it is a choice, not a rule. For us the user already chose blue-grey; keep it.
2. Glare. Off-white text (about 0.96 lightness) instead of pure white. 100% white on near-black gives very high contrast (21:1 on pure black) and glare/halation for some readers (weak: widely repeated, I did not find a primary study). Material cites 15.8:1 as its target for white on its surface (medium); my proposal lands at 16.4:1 on the page and 14.4:1 on a card (computed).
3. Elevation by lighter surface, not by shadow. Material: higher surfaces are lighter, shadows show poorly on dark (medium). My arithmetic agrees: a shadow can only get as dark as black, and black against a page of lightness 0.19 is 1.12:1 (strong, computed, section 3.2).
4. Saturation shifts. Saturated colours can vibrate on dark backgrounds; Material suggests desaturating or lightening accents (medium). The user wants red, yellow, blue kept saturated; the proposal keeps red and yellow identical to light mode and only shifts blue, and only for text contrast, not to pastel.
5. Contrast targets. WCAG 1.4.11 Non-text Contrast: UI component boundaries and focus indicators need 3:1 against adjacent colours; a visible border is not required if text identifies the control; hover effects are exempt (strong, W3C Understanding page read this session). Text 4.5:1 (WCAG 1.4.3; not fetched this session, widely known, medium). Hard shadows are decorative and not required to meet 3:1.
6. Borders: the border is the real separator in this style. Make it a lighter grey of the page hue, thick (2-4 px), with at least 3:1 on every surface it touches.
7. Do not just swap `black` for `white` in shadows. A white hard shadow on a dark page reads as a glowing outline (that is what the current dark mode does). The project rule is "no glow".
8. Photos: bright photos on a dark page look much brighter than the UI. Common treatments: a border (we already have thick borders), an inner neutral background, optionally a small brightness reduction (about 0.9) in dark only. The brightness reduction is my suggestion, untested (weak).
9. Semantic tokens only. Components should use `bg-background`, `bg-card`, `border-border` etc., not `bg-black`/`text-white`. Hard-coded colours found in the repo: `app/manifest.ts` (`background_color #ffffff`, `theme_color #ff3333`) and the dialog/alert-dialog overlays (`bg-black/10 dark:bg-black/70`) (strong, grep).

## 3. Proposed palette

Hue 255 (blue-grey) for neutrals. L = OKLCH lightness, C = chroma, h = hue.

### 3.1 Tokens

| Token | oklch | Approx sRGB hex | Notes |
|---|---|---|---|
| `--background` (page) | `oklch(0.19 0.02 255)` | `#0e141d` | Dark blue-grey, not black. |
| `--card` | `oklch(0.245 0.025 255)` | `#18212c` | +0.055 lightness above the page (one step). |
| `--popover` | `oklch(0.285 0.028 255)` | `#212b38` | One more step, floats above cards. |
| `--muted` | `oklch(0.30 0.025 255)` | `#252f3a` | Chips, disabled areas; slightly lighter than card (current dark has muted darker than card). |
| `--foreground` | `oklch(0.96 0.006 255)` | `#eff2f6` | Off-white, slightly blue. |
| `--muted-foreground` | `oklch(0.78 0.025 255)` | `#adb9c8` | Secondary text. |
| `--border` / `--input` | `oklch(0.62 0.035 255)` | `#78889b` | Lighter grey, same hue. |
| shadow colour | `oklch(0.10 0.015 255)` | `#020307` | Darker than the page (user's choice). |
| `--primary` (red) | `oklch(0.6489 0.2370 26.9728)` | `#ff3333` | Unchanged from light theme. |
| `--primary-foreground` | `oklch(0.16 0.02 255)` | `#080e16` | Dark ink on red (light theme uses black on red for the same reason). |
| `--secondary` (yellow) | `oklch(0.9680 0.2110 109.7692)` | `#ffff00` | Unchanged. |
| `--secondary-foreground` | `oklch(0.16 0.02 255)` | `#080e16` | |
| `--accent` (blue) | `oklch(0.54 0.21 262)` | `#2063e6` | Light theme blue is `0.5635 0.2408 260.8`; slightly less chroma and lightness so off-white text passes. |
| `--accent-foreground` | `oklch(0.96 0.006 255)` | `#eff2f6` | |
| `--destructive` | `oklch(0.56 0.22 25)` | `#d81327` | Deeper than primary, so the two reds differ. |
| `--destructive-foreground` | `oklch(0.96 0.006 255)` | `#eff2f6` | |
| `--ring` | `oklch(0.88 0.17 100)` | `#f2d935` | Yellow focus ring (see 3.2 for the one caveat). |
| header surface | `oklch(0.50 0.20 27)` | `#bb0916` | Saturated deep red band, off-white text. Not pastel. |
| header text | `oklch(0.96 0.006 255)` | `#eff2f6` | |

Hex values are my conversion for sanity checks; they are sRGB approximations. All OKLCH values above were checked to be inside the sRGB gamut (an earlier try, `oklch(0.66 0.19 260)`, was out of gamut and was dropped). Note: current `--primary` hex `#ff3333` and yellow `#ffff00` are the exact light-theme values converted, so red/yellow are not changed.

### 3.2 Contrast ratios (how computed, and results)

Method (strong, arithmetic): convert OKLCH to linear sRGB with the standard OKLab matrices, clamp to 0-1, relative luminance Y = 0.2126 R + 0.7152 G + 0.0722 B on linear values, ratio = (Y_lighter + 0.05) / (Y_darker + 0.05) (the WCAG 2 formula). I ran this in a small Python script in the scratchpad (not in the repo).

Luminance Y: page 0.0069; card 0.0147; popover 0.0232; muted 0.0271; border 0.2389; foreground 0.8851; muted-fg 0.4753; red 0.2387; yellow 0.9278; blue (accent) 0.1487; destructive 0.1514; header 0.1076; ink 0.0041; shadow 0.0010.

Worked example, foreground on page: (0.8851 + 0.05) / (0.0069 + 0.05) = 0.9351 / 0.0569 = 16.4.

| Pair | Ratio | Target | Result |
|---|---|---|---|
| foreground on page | 16.44 | 4.5 | pass |
| foreground on card | 14.44 | 4.5 | pass |
| foreground on popover | 12.77 | 4.5 | pass |
| foreground on muted | 12.13 | 4.5 | pass |
| muted-foreground on page | 9.24 | 4.5 | pass |
| muted-foreground on card | 8.11 | 4.5 | pass |
| muted-foreground on muted | 6.82 | 4.5 | pass |
| border on page | 5.08 | 3 | pass |
| border on card | 4.46 | 3 | pass |
| border on popover | 3.95 | 3 | pass |
| border on muted | 3.75 | 3 | pass |
| ink on primary red | 5.34 | 4.5 | pass |
| ink on yellow | 18.07 | 4.5 | pass |
| foreground on accent blue | 4.71 | 4.5 | pass (tight) |
| foreground on destructive | 4.64 | 4.5 | pass (tight) |
| foreground on header red | 5.93 | 4.5 | pass |
| red on page / card | 5.08 / 4.46 | 3 | pass |
| yellow on page / card | 17.19 / 15.10 | 3 | pass |
| blue on card | 3.07 | 3 | pass (tight) |
| destructive on card | 3.11 | 3 | pass (tight) |
| yellow ring on page / card | 12.96 / 11.39 | 3 | pass |
| yellow ring on red or blue fill | 2.55 / ~2.3 | 3 | fail |
| card vs page | 1.14 | none | surfaces are separated by border, not contrast |
| popover vs card | 1.13 | none | same |

Things the table says that matter:
- Blue and destructive text pairs only clear 4.5 by a small margin (4.71, 4.64). Do not make those fills darker or the text dimmer.
- The yellow ring fails 3:1 when it sits directly on a red or blue fill. Use a ring with an offset gap (so it touches the page/card), or use `--primary-foreground` for the ring inside the red header (the current header already does `[--ring:var(--primary-foreground)]`, strong, `components/site-header.tsx:23`).
- For the light theme, white on the light blue `oklch(0.5635 0.2408 260.8)` is 4.83:1 (computed) so no light-theme fix is needed there; I mention it because off-white (not white) text on that blue measured 4.30 and failed, which is why dark blue is slightly different.

### 3.3 Hard shadows on a dark page

Facts (strong, computed): shadow `#020307` against page `#0e141d` is 1.12:1; against a card 1.27:1. Even pure black on this page is only 1.14:1. So a darker-than-page shadow is a faint offset, visible mainly on good screens in dim rooms, and it will not be seen at all on some displays.

Options:
- A (user's choice, recommended to try first): dark shadow `oklch(0.10 0.015 255)`, 4px 4px, keep the thick light-grey border as the main edge. The shadow adds weight but not legibility. The pressed state (translate plus smaller shadow) still reads from movement.
- B (fallback if A looks flat in review): a mid-dark, hue-tinted shadow `oklch(0.40 0.035 255)` (`#3b495b`): 2.01:1 on the page, 1.76:1 on a card; or `oklch(0.34 0.03 255)` (`#2e3947`): 1.57:1 on the page. This is lighter than the page, so it breaks the "darker than page" requirement; it is still not a glow (no blur, no white). Decision for the user.
- Not recommended: white shadows (the current behaviour), per rule 7.
- Remember the shadow must stay hard: `--shadow-blur: 0px`, opacity 1. Shadow colour should be its own token in dark, not `currentColor` (Gumroad's approach would make it white).

Raising the page to `oklch(0.22 0.02 255)` changes little: shadow `oklch(0.12 0.02 255)` would be 1.17:1 (computed). It does not fix the physics.

## 4. Risks for our case

1. Illustrations use tokens, not `currentColor`. Across `components/illustrations/*.tsx`: about 95 `fill-chart-*`, 55 `fill-foreground`, 46 `fill-background`, 3 `fill-muted`, stroke `stroke-foreground` (strong, grep). In dark: `fill-foreground` turns large shapes off-white (glare, and the outline `stroke-foreground` then has no contrast against them); `fill-background` becomes the page colour (fine, but shapes may merge with the page); `fill-chart-*` need dark-theme values that keep a 3:1 or visible gap against the page and against the off-white outline. The tweakcn chart colours (`chart-1..5`) are not part of this palette yet; needs a decision and a visual review of each illustration in dark.
2. Item photos. `item-photo.tsx` draws photos with `object-cover` inside `bg-muted` (strong). White-background product photos will be the brightest things on the page (weak, reasoning). Mitigations: keep the thick border, optionally `dark:brightness-90` on the image (untested), never put the photo on a pure black surface. The category illustration fallback is the same illustration problem as above.
3. Arabic RTL. Colour tokens do not change with direction. The question is the shadow: hard shadows are drawn at `+4px +4px` (right and down) which is a physical light direction; I recommend keeping it unchanged in RTL (consistent light source), but mirrored layouts may show it on the "wrong" side of a card. Design decision, no evidence either way (weak). Arabic text in Noto Naskh/Noto Sans Arabic with thin strokes can look weaker light-on-dark; check body weight and size in dark (weak).
4. Other scripts (zh, ja, ko, vi, ru): thin CJK glyphs and diacritics on dark backgrounds lose contrast faster than Latin (weak). Check the same sample text in dark in each of the 12 languages before release, including `muted-foreground` text.
5. Layers: the current dark makes muted darker than the card (strong); the proposal makes muted lighter than the card. Components relying on "muted = recessed" (for example the photo placeholder `bg-muted`) will look raised, not recessed. Needs a quick visual pass.
6. Overlays: dialogs use `dark:bg-black/70` (strong). On a blue-grey page a pure black scrim is acceptable but slightly colder; optional token `oklch(0.10 0.015 255 / 0.7)`.
7. Manifest and theme colour: `app/manifest.ts` has `background_color #ffffff` which flashes white before a dark page loads in a PWA (strong, read). A dark variant is not possible in a single manifest field; just note it.
8. `color-scheme` is set to dark under `.dark` (strong, `globals.css:195`); scrollbars and form controls follow it. Native `<select>` or date pickers may ignore the custom palette.

## 5. Decided myself / not verified

Decided myself: hue 255; the lightness steps (0.19 / 0.245 / 0.285 / 0.30); border at 0.62; muted lighter than card; blue and destructive values chosen to clear 4.5:1 with off-white text; destructive differs from primary; header uses a deep red band rather than the bright primary; the yellow ring.

Not verified:
- Whether the palette looks good: I computed contrast only; I rendered nothing. The user or a code session should view it with a quick test page.
- jawa.gg light theme and other pages; any dark-mode neo-brutalist showcase site (I found none I could verify).
- Official Material and Apple pages in full (excerpts/titles only).
- WCAG 1.4.3 text on the W3C page (not fetched; 4.5:1 is the standard AA value).
- APCA contrast (WCAG 3 draft) for the proposed pairs.
- Rendering of Arabic and CJK glyphs in dark.
- Effect on every existing illustration and photo.

## Sources

- https://jawa.gg (computed styles measured 2026-10-24)
- https://github.com/ekmas/neobrutalism-components (`src/styling/globals.css`)
- https://github.com/antiwork/gumroad (`app/javascript/stylesheets/tailwind.css`)
- https://github.com/pixelact-ui/pixelact-ui (`src/index.css`)
- https://github.com/radix-ui/colors (`src/dark.ts`)
- https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
- https://m2.material.io/design/color/dark-theme (search excerpt)
- https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- Project files read: `app/globals.css`, `components/item-photo.tsx`, `components/site-header.tsx`, `components/illustrations/*.tsx`, `app/manifest.ts`
