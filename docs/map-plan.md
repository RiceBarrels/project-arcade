# Approximate-area map: plan

> Superseded 2026-11-02: batch G replaces the city list with a meeting address and an approximate area per listing (location redesign v2; docs/copy-en.md section 37). This plan is kept as a dated record; its city picker, GeoNames data and "no coordinates on items" rule no longer apply.

Status: proposal only. Nothing is installed, no code or database changed, no account registered.
Scope: an approximate-area map (city or region level, never a street or exact point) on project-arcade.
Date of the checks below: 2026-10-24. Evidence labels: **strong** = read on the owner's own page/docs or measured by me; **medium** = secondary source or my reading of primary sources; **weak** = search excerpt only or inference. "Not verified" means I did not confirm it.

## 0. Summary

1. **Recommended v1: a city-level map on Browse only, behind a "Map" tab next to the existing list.** The list stays the default view and doubles as the text alternative.
2. **Data: no coordinates on items.** Add a public `places` table (city centroids from the GeoNames dataset, CC BY 4.0) and a nullable `items.place_id`. The listing form gets a city picker instead of free text. The database then never holds anything finer than a city centre, so there is nothing to round and nothing to leak. No geocoder is called anywhere.
3. **Tiles: OpenFreeMap vector tiles, with our own style JSON files (light and dark) in `public/`.** Free, no key, no stated request limit, commercial use allowed, no SLA. Attribution is required. Visitors' IP addresses go to a third party (Cloudflare-fronted), so the privacy page needs one extra paragraph.
4. **Library: MapLibre GL JS directly, lazy-loaded, client only.** About 277 KB gzip JS + 10 KB gzip CSS (measured). Leaflet alone is smaller (about 43 KB + 3.5 KB) but then we would use the heavy bridge anyway for vector tiles, so CLCAuto's stack costs more than MapLibre alone (about 322 KB gzip for Leaflet + bridge + MapLibre).
5. **shadcn rule:** shadcn has no map component (searched the configured `@shadcn` registry for "map": no map component). Any map is therefore our own component and needs the user's approval. The smallest option is **one client component plus one loader** (section 8).
6. **Do not copy CLCAuto's browser-side geocoding.** It breaks Nominatim's policy (section 4.3). (Corrected 2026-11-03: the usage policy does not ban browser-side use as such. What breaks it is autocomplete or search-as-you-type, no identifying Referer or User-Agent, more than 1 request per second for the whole site, or systematic and grid queries. Batch G uses browser-side Nominatim within those rules; see docs/copy-en.md section 37.)

## 1. What the map is for, and where it appears

| Place | Proposal | Why |
|---|---|---|
| Browse (`app/[locale]/browse/page.tsx`) | Add a List / Map switch (shadcn `Tabs`, already in `components/ui/tabs.tsx`). Map tab shows one circle per city with the number of available items; clicking a circle filters the list to that city (reuse the existing search/city filter). | Answers the real question "is anything near me" without precise data. |
| Item detail | **No map in v1.** Keep the city text. Optional later: a small non-interactive map of the same city centroid. | A map of one centroid adds a third-party request on every item page for little value. |
| Listing form (`components/list-form.tsx`) | **No map.** Replace the free-text "Pickup area" input with a city picker (section 3). No pin dropping, no browser geolocation. | A pin map invites people to place their house; the picker cannot. Do not call `navigator.geolocation` anywhere: it would collect an exact position. |
| Profile | Nothing. The profile already has a free-text `city`; out of scope. | |

## 2. Privacy rules (apply to every option)

- Stored location precision is at most **a city centre rounded to 2 decimals** (about 1.1 km north-south; strong, arithmetic: 0.01 degree of latitude is about 1.11 km). With the `places` table the value is the city centre itself, so the 2-decimal rounding is just storage hygiene.
- No exact address, no street, no postcode, no browser geolocation, no device location.
- The map shows **circles sized by item count per city, never one pin per item** (a pin per item at the same point is also a stacking problem, section 7).
- Map tiles are requested by the visitor's browser from the tile server. The tile server sees the visitor's IP address, user agent and the page URL as referrer. Our database receives no map data from visitors.
- What is stored where (to state on the privacy page): the `places` table is public reference data; `items.place_id` links a listing to a city; nothing about where a visitor is.
- Legal context (not legal advice; **medium**): a German regional court (LG Muenchen I, 3 O 17493/20, 20 January 2022) awarded EUR 100 for sending a visitor's IP address to Google Fonts without consent; it is a first-instance ruling and not binding elsewhere. The same logic could be applied to any third-party map tile host. Mitigations here: say so in the privacy text, load tiles only when the visitor opens the Map tab (not on page load), and optionally add a click-to-load placeholder (phase 3).

## 3. Data model: three ways to get from "city text" to a map point

Today: `items.city text not null` (free text, `supabase/01-schema.sql:82`), `profiles.city text`; search matches `city ilike`.

| | A. Static city dataset (recommended) | B. Server-side geocoding with cache | C. Browser-side geocoding (CLCAuto) |
|---|---|---|---|
| How | Import GeoNames cities into a `places` table; the form picks a place; `items.place_id` references it. Coordinates come from the join. | Server action geocodes the typed text, stores `approx_lat/approx_lng` (rounded), caches by normalised query, throttles. | Browser calls Google, then Nominatim, with the typed text. |
| New columns | `places(id, geonameid, name, ascii_name, admin1, country_code, lat numeric(6,2), lng numeric(6,2), population)` + `items.place_id` (nullable at first, `items.city` kept as display label) | `items.approx_lat numeric(5,2)`, `items.approx_lng numeric(5,2)` nullable + `geocode_cache` table | none or per item |
| Who computes | Nobody at runtime; a one-off import script in the database session | Next server action at save time | The visitor's browser |
| Third parties at write time | None | One geocoder | Two geocoders, with the user's typed text and IP |
| Privacy | Best: the finest thing stored is a city centre. A user cannot enter a street. | Weaker: if the user types a street the geocoder returns a street point; we would then have to round, and rounding to 2 decimals still places a person within about 1 km. We would need to restrict results to place-level (Open-Meteo returns populated places only, **medium**; Nominatim needs a `featureType` filter, **not verified**). | Worst: typed text goes to third parties from the browser, which also fails the Nominatim policy. |
| Accuracy and ambiguity | Picker shows "Portland, Oregon, US" so no ambiguity; names can be localised (GeoNames has alternate names, **strong** from its readme) | "Portland" returns the wrong one unless country/state are forced | Same ambiguity |
| Coverage | Limited to the dataset threshold: cities15000 (about 25,000 records; zip 3.3 MB), cities5000 (about 50,000; zip 5.7 MB), cities1000 (about 130,000; zip 11.1 MB), cities500 (about 185,000; zip 13.9 MB). Sizes are Content-Length headers I read; record counts from the GeoNames readme (**strong**). Neighbourhood-level "areas" do not exist in it. | Any text | Any text |
| Cost/limits | $0. 25k-185k rows in Postgres is small. Data licence CC BY 4.0, so a credit line is needed (**strong**). | Open-Meteo free API: under 10,000/day, 5,000/hour, 600/min, 300,000/month, free only for non-commercial incl. "non-profit websites or apps that do not have subscriptions or advertising"; and the page warns shared hosts like Vercel may hit limits sooner (**strong**, their terms page). Nominatim: max 1 request per second, valid User-Agent, caching expected, no autocomplete (**strong**, OSMF policy). Photon public API: no numbers, "be fair", no availability guarantee (**strong**). | Same limits but unenforceable and visible |
| Work | One import script + SQL file + picker component | Server action, cache table, throttle queue, error UX | already built by them |

**Recommendation: A.** It is the only option where the privacy statement can be simple ("we store the city you choose, nothing finer"). It also fixes today's typo problem (free-text cities like "portland" vs "Portland, OR") and makes the per-city count on the map a plain `group by place_id`.

Details to settle in the first slice:
- Dataset threshold: start with **cities5000** (about 50,000 places; the zip is 5.7 MB; I estimate 4-6 MB of SQL/CSV after dropping unused columns; **weak**, not measured because I did not download the data). Smaller towns are not available; add an "other city" fallback (free text, no map point) so nobody is blocked.
- Keep `items.city` as the label (copied from the chosen place name + admin1) so existing search, cards and mock data keep working. Existing rows have free text and no `place_id`; they simply do not appear on the map until the owner edits them (no backfill geocoding needed).
- Picker input uses the shadcn Command/Popover combobox pattern. The search runs as a database query (`ilike` on `ascii_name`, ordered by population, limit 8) so the 50k rows never ship to the browser.
- Rounding: store `lat/lng` at 2 decimals in `places`. Add a CHECK that scale is at most 2 so a later migration cannot slip in precise points.
- Who computes: the database session imports the dataset once (production SQL only when the user says so there). GeoNames attribution goes in the footer or an About page.

Fallback if the owner wants "any typed place" later: option B restricted to place-level results, behind a server action that throttles to 1 request/second and caches by normalised text, with a real User-Agent that has a contact URL. That is phase 3 at the earliest.

## 4. Where CLCAuto's approach helps and where it does not

What CLCAuto told us (via huarenershouche-4b, second-hand; I did not inspect their code): Leaflet used directly, one wrapper loaded with `next/dynamic` and no SSR; OpenFreeMap vector tiles through `@maplibre/maplibre-gl-leaflet`, lazy; own style JSON for light/dark, self-hosted glyphs; OSM raster fallback with a CSS filter in dark; browser-side geocoding Google then Nominatim; no RTL, no rounding, no map privacy text, no keyboard or text alternative.

### 4.1 Keep
- One wrapper component, `next/dynamic` with `ssr: false` inside a Client Component. The Next docs in this repo confirm `ssr: false` works only in Client Components and errors in Server Components (`node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`, **strong**).
- OpenFreeMap tiles, own style JSON for light and dark.

### 4.2 Change
- **Use MapLibre GL JS directly, not Leaflet + bridge.** The bridge `@maplibre/maplibre-gl-leaflet` 0.1.4 needs Leaflet ^1.9.3 plus maplibre-gl as peers (npm metadata, **strong**). We would ship both libraries (sizes in section 6) for no benefit, since we do not need Leaflet's plugins.
- **No raster fallback with a CSS filter in v1.** OSM's tile policy (**strong**) allows interactive viewing but wants a distinct stable User-Agent/Referer, clear attribution, no prefetch, and warns that availability is best effort and can be withdrawn; for an app with many users it points to commercial providers, self-hosting or vector tiles. A CSS `invert` filter on OSM tiles also fights our designed blue-grey dark theme. If OpenFreeMap fails, the fallback is simply the list view (section 9).

### 4.3 Do not copy: browser-side geocoding
Nominatim policy (read today; **strong**): hard cap of 1 request per second per application; a valid User-Agent or Referer, library defaults not accepted; results should be cached; no autocomplete; periodic background requests count as bulk geocoding; apps must be able to switch the service off without a software update. Browser calls from many visitors share no throttle and cannot be cached by us. With option A there is no geocoding at all.

## 5. Tile provider and terms

Checked on openfreemap.org today (**strong** for what those pages say; the ToS page is dated 14 October 2026):

| Topic | What the pages say |
|---|---|
| Cost / key | Free, no registration, no API key. |
| Limits | Home page: the public instance has **no limits on map views or requests**. Offline downloads only: up to 3,000 tiles or 50 MB per download, max 4 parallel requests, unique User-Agent. The ToS prohibits automated data collection other than those offline downloads. |
| Commercial use | Home page: allowed. (The ToS page itself does not address it.) |
| Attribution | Home page: **required**; MapLibre adds it automatically; the OpenFreeMap part is optional, the OpenMapTiles and OpenStreetMap credit is not. The ToS page says "none specified", so the two pages disagree: follow the stricter home page and keep the MapLibre attribution control visible. |
| Guarantee | None: "as-is", no SLA, the operator may discontinue it at any time without notice, Hungarian law and arbitration in Budapest. Funded by donations; they ask heavy users to sponsor. |
| Custom styles | If you change a style you must host the style JSON yourself (quick-start page). Styles offered: liberty, bright, positron (URLs given), also dark, fiord and 3D listed without URLs. |
| Self-hosting | Possible from full-planet images (config in their GitHub repo); not evaluated here. |
| Privacy | Cloudflare is used as CDN; using the service consents to its processing of requests (ToS). The tile host sees visitor IPs. |

**Self-hosted vs hosted:**
- **Hosted OpenFreeMap (recommended for v1):** zero cost, zero ops. Risk: single point of failure with no SLA (mitigation: section 9) and the terms can change.
- **Self-hosted tiles (phase 3 option):** serving our own region extract (e.g. a PMTiles file) removes the third-party IP exposure and the SLA risk. Costs storage and bandwidth, and needs a data/update process. I did not verify any provider's free tier for this; **not verified**.
- **Our own style JSON** goes in `public/` (two files). Glyphs and sprites: the OpenFreeMap styles point at their own glyph/sprite URLs; CLCAuto self-hosts glyphs. For v1 I propose labels from OpenFreeMap's glyph endpoint (fewer files); self-hosting glyphs is a privacy/robustness upgrade for phase 3. **Not verified:** the exact glyph and sprite URLs inside the current style JSON and whether the glyph set covers Arabic, Thai, Korean and Japanese labels.

Other options I looked at and rejected for v1:
- `mapcn` (shadcn-style MapLibre wrapper, MIT, copy-paste; mapcn.dev says "works with any MapLibre-compatible tiles", automatic light/dark map styles, no API key needed). It is a third-party registry, not `@shadcn` (only `@shadcn` is configured in `components.json`), so using it needs the user's approval, same as our own component. Its demo credits CARTO basemaps, and one search summary says CARTO basemaps need an enterprise licence for commercial use (**weak**, not confirmed on CARTO's own page). Another search excerpt says the install goes through 21st.dev and needs an API key, which contradicts mapcn.dev's own page (**weak**, unresolved). Worth reconsidering only if the user prefers copying a ready component over writing one.
- OSM raster tiles: section 4.2.
- Google/Mapbox/MapTiler: keys, quotas, billing; against the "no cost" constraint (not researched further).

## 6. Bundle size and lazy loading

Measured today from the jsDelivr copies of the latest npm versions (gzip -9 of the dist file; real build output will differ a little):

| File | Version | Raw | Gzip |
|---|---|---|---|
| `maplibre-gl.js` | 6.15.0 (BSD-3-Clause) | 1,056,837 B | 275 KB |
| `maplibre-gl.css` | 6.15.0 | 71,596 B | 10 KB |
| `leaflet.js` | 1.9.4 (BSD-2-Clause) | 147,552 B | 42 KB |
| `leaflet.css` | 1.9.4 | 14,806 B | 3.5 KB |
| `leaflet-maplibre-gl.js` (bridge) | 0.1.4 (ISC) | 9,296 B | 2.7 KB |

So: CLCAuto stack about 322 KB gzip JS, MapLibre alone about 275 KB, Leaflet raster alone about 42 KB. Tiles and style are extra network requests (not measured).

Loading plan:
- The Map tab content is a client component loaded with `next/dynamic({ ssr: false })` only after the visitor selects the Map tab, so the Browse list page pays **zero** map bytes by default (**strong** as a design; verify with a build analysis in slice 1).
- Import `maplibre-gl/dist/maplibre-gl.css` inside the lazy module only.
- Page data for the map is a small JSON list `{place_id, name, lat, lng, count}` (one row per city), not per item.
- Needs WebGL. Browsers without it fall back to the list (section 9).

## 7. Map behaviour, dark mode and RTL

**Rendering:** one GeoJSON source and one circle layer plus a count label layer, not DOM markers. Cluster-free by design because the data is already one point per city; if two cities are very close, the circles overlap at low zoom, which is acceptable for city-level data.

**Dark mode:** two style JSON files (light, dark) selected from the active theme and swapped with `map.setStyle()` when the theme toggles. Colours come from the dark palette in `docs/dark-mode-research.md` (map background near oklch(0.19 0.02 255), roads and water as blue-grey steps; circle fill the primary red or yellow with ink labels). Map colours inside a style JSON cannot read CSS variables, so values are copied once (note the duplication in a comment). No CSS filter inversion.

**Neo-brutalism look:** thick black border and hard shadow on the map container (same classes as `Card`), flat colours, no gradients, positron-like low-detail base so the circles dominate. Style tuning is design work for the code session.

**RTL (Arabic):**
- Put `dir="ltr"` on the map container so MapLibre's control positions (top-right zoom, bottom-right attribution) do not mirror unexpectedly, and keep our own surrounding UI (tabs, list, legends) in the page direction. I reasoned this from how absolute-positioned controls behave; **not verified** in a browser.
- Map label text: MapLibre supports a right-to-left text plugin via `setRTLTextPlugin` (the string exists in the 6.15.0 dist; the docs page I tried returned 404, so the loading details are **not verified**). It is only needed if labels in Arabic/Hebrew script are shown, for example when the map is zoomed over an Arabic-speaking region. Labels use each place's local name in v1 (no per-language label switching), so the plugin can be skipped in slice 1.
- Our own text (counts, "N items in Portland") is translated and rendered by React, not by the map, so it needs no map-specific RTL work.

## 8. Accessibility

The WebGL canvas is not readable by screen readers (**medium**: standard for canvas maps; I found no MapLibre-specific page confirming how much it exposes). Therefore:

- **Text alternative is mandatory and is the existing list.** The Map tab sits next to the List tab; below the map render an "Items by area" list (city name, count, link to the filtered list) as real links. This satisfies a text alternative for non-text content (WCAG 1.1.1) and works with a keyboard.
- Map container: `role="region"` with `aria-label` (translated), plus a visible instruction line "Use the list tab for a text version" (copy for 5号).
- Keyboard: MapLibre's bundled JS includes a keyboard handler and 11 `aria-label` strings (counted in the 6.15.0 dist; **medium**, I did not test in a browser). Test in slice 1: Tab reaches the map and zoom buttons; arrow keys pan; +/- zoom; Escape does not trap. Do not rely on clicking circles for the only route to the city filter; the list links cover it.
- Reduced motion: disable `flyTo` animations when `prefers-reduced-motion` is set (use `jumpTo`).
- Contrast: circle labels need 4.5:1 and circle edges 3:1 against the map background, in both themes (`docs/dark-mode-research.md` has the tool and numbers).
- Leaflet comparison (strong, Leaflet docs): `keyboard: true` by default and markers can be tabbed to with Enter; useful, but we are not using Leaflet.

## 9. Failure behaviour

- WebGL missing, script failed to load, tile host down: show a short message and the "Items by area" list; never a blank box. This is the main mitigation for OpenFreeMap having no SLA.
- Tile host blocked by an ad blocker or network: same fallback.
- Slow network: skeleton (existing style) while the chunk loads.

## 10. Files and components needed (smallest option)

Smallest viable v1 = **2 new components, 2 style files, 1 data module, 1 SQL file, 1 script**, plus edits to 2 existing files. Everything but the two components and the picker is plumbing.

New files (all need the user's approval where they are UI components, per the shadcn-only rule):
1. `components/area-map.tsx`: client component, MapLibre init, GeoJSON circle + count layers, theme-aware style swap, cleanup on unmount, keyboard/aria setup. **Own component.**
2. `components/area-map-loader.tsx`: tiny client component that holds `dynamic(() => import("./area-map"), { ssr: false })` and the loading/failed placeholder. **Own component.** (Could be merged into file 1 only if the module is split with a dynamic import inside an effect; keeping two files is simpler.)
3. `public/map-style-light.json`, `public/map-style-dark.json`: data files.
4. `lib/data/places.ts`: server query for the per-city counts and the place search.
5. `supabase/10-places.sql`: `places` table, `items.place_id`, RLS (public read on `places`, no writes), CHECK on coordinate scale. Database session only.
6. `scripts/import-places.ts` (or an equivalent one-off): turns the GeoNames file into SQL/CSV. Database session.

If the user wants the picker in the same slice: 7. `components/city-picker.tsx` (own composition of the shadcn `Command` + `Popover`; **needs those two registry components added**, which are shadcn registry items and so allowed). Without it the form keeps the free-text input and the map shows only items that have a `place_id`, which would be none at launch, so the picker is effectively part of slice 1.

Edits: `app/[locale]/browse/page.tsx` (tabs + map), `components/list-form.tsx` (picker replaces the text input). Plus `package.json` gets one dependency, `maplibre-gl` (exact pinned version, no `^`, matching how the repo pins Supabase packages). New npm dependencies need approval from the user before anyone installs; I installed nothing.

Registry items needed: `Tabs` (already present), `Command` and `Popover` (not present in `components/ui`; add through the shadcn CLI).

## 11. Privacy and legal text needed (for 5号)

Copy must come from `docs/copy-en.md` and the project says not to invent legal text, so these are **required statements** for the owner to review (or a lawyer), not final wording. English drafts:

1. Listing form, under the city picker: "Pick your city. We only store the city you choose, never your street address."
2. Browse map helper line: "The map shows cities, not addresses. Each circle counts the items shared in that city."
3. Privacy page, "What we store about location": "Each listing is linked to a city from a public list of cities. We do not store street addresses, GPS positions or your device location."
4. Privacy page, "Maps": "When you open the map, your browser loads map tiles from OpenFreeMap. That service can see your IP address, browser type and the page you came from. We do not send it your account or listing data. See its terms at openfreemap.org."
5. Map attribution line (also the on-map control): "OpenFreeMap, OpenMapTiles, data from OpenStreetMap contributors." (MapLibre adds this automatically.)
6. Footer or About credit: "City data from GeoNames, licensed CC BY 4.0."
7. Failure/empty states: "The map could not load. Use the list instead." and "No items in this area yet."
8. Accessibility: map region label "Map of cities with available items" and the helper "Use the List tab for a text version."
9. Cookie/consent: the map sets no cookie that I know of, but this is **not verified** (needs a network-panel check with the Chrome tools in slice 1). If the owner serves EU visitors, whether consent or a click-to-load step is needed is a legal question I cannot answer.

All of these need the 11 other locales through the usual i18n process.

## 12. Cost and limits

- Tiles: $0 on OpenFreeMap's public instance; donations requested, not required (strong).
- Geocoding: $0 and none needed with option A.
- Dataset: free, CC BY 4.0 (strong).
- Database: tens of thousands of small rows; negligible on Supabase free tier (not measured).
- Vercel: the map JS is a static chunk; no new function invocations (the per-city count query runs on the Browse page's existing server render).
- Hidden cost: maintenance of two style JSON files and a theme sync.

## 13. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| OpenFreeMap has no SLA and can stop at any time | Map breaks | List fallback (section 9); phase 3 self-hosting; make the style URL a single config constant |
| Third-party IP exposure (tile host) | Privacy/legal | Lazy-load only on Map tab; privacy sentence 4; optional click-to-load; later self-host |
| Free-text cities already in the database | Not mappable | Show them only in the list; edit flow prompts to pick a city |
| Small towns missing from the dataset | Users cannot pick their town | Choose cities5000 or cities1000; "other city" free-text fallback with no map point |
| Few items in v1 | Map looks empty | Hide the Map tab until at least N cities have items (decide with the owner) |
| 277 KB gzip lazy chunk on slow phones | Slow Map tab | It loads only on demand; show a skeleton; measure in slice 1 |
| Two attribution sources disagree on whether attribution is optional | Terms breach | Follow the stricter page; keep the on-map attribution control |
| Dark style drift from the CSS tokens | Visual mismatch | Single documented copy of the palette; review with the dark-mode doc |
| Arabic labels render wrong without the RTL plugin | Broken labels over Arabic regions | Skip in slice 1; add plugin in a later slice and test |
| MapLibre/Leaflet peer ranges and breaking majors | Upgrade pain | Pin exact versions |

## 14. Phased plan

**Phase 0 (decisions, no code):** the user approves (a) the map at all with the privacy wording, (b) the two own components and the picker, (c) the `maplibre-gl` dependency, (d) GeoNames cities threshold, (e) OpenFreeMap as tile source.

**Phase 1, proposed first slice: "City map on Browse".**
1. Database session: `places` table + import + `items.place_id` + RLS + scale CHECK; verification queries.
2. Code session: `lib/data/places.ts`, `CityPicker` in `list-form.tsx`, `AreaMapLoader` + `AreaMap`, Tabs on Browse, "Items by area" text list, light/dark style JSON.
3. Docs: copy for 5号 (section 11), privacy page paragraph, footer credits.
4. Checks: `bunx tsc --noEmit`, `bun run build` (look at the chunk size), `bun run lint`; manual: keyboard, dark mode, one RTL locale, WebGL-off fallback, network panel to confirm which hosts the Map tab contacts and that no cookies are set.

**Phase 2:** item-detail mini map (optional), locale-aware labels, RTL text plugin, click-to-load placeholder, map colour sync with the theme tokens, profile city using the same picker.

**Phase 3 (only if needed):** self-hosted tiles/glyphs, place-level server-side geocoding for "any typed place" with throttling and cache, neighbourhood areas.

## 15. Decided myself

- Recommended option A (static GeoNames places) over server geocoding.
- Recommended MapLibre directly instead of Leaflet + bridge.
- Proposed cities5000 as the starting dataset; this is a trade-off, not a fact.
- Proposed `dir="ltr"` on the map container; not tested.
- Treated the `Command`/`Popover` combobox as the picker pattern; I did not read those registry files.

## 16. Not verified

- Whether OpenFreeMap's ToS and home page really disagree on attribution, or one is stale (I followed the stricter).
- Exact URLs and language coverage of the glyphs/sprites in OpenFreeMap's styles; Arabic/CJK label quality.
- MapLibre's real keyboard and screen-reader behaviour (only string counts in the dist); the RTL plugin loading docs (page 404).
- Cookies set by the tile host, and consent requirements for EU visitors.
- Any provider's free self-hosting tier for tiles; CARTO's licence for non-profits; the mapcn install key question.
- The actual SQL size and import time of cities5000 (I read zip Content-Length only, did not download the data).
- Whether Open-Meteo returns only place-level results (relevant only to the later option B).
- Real build chunk sizes in this repo; numbers above are CDN dist files.
- Whether `Command` and `Popover` match our neo-brutalism theme without edits.

## Sources

- OpenFreeMap: https://openfreemap.org/ (limits, commercial use, attribution, no SLA), https://openfreemap.org/tos/ (ToS, last updated 14 Oct 2026), https://openfreemap.org/quick_start/ (style URLs, custom style hosting, MapLibre and Leaflet snippets).
- Nominatim usage policy: https://operations.osmfoundation.org/policies/nominatim/ (no date on page).
- OSM tile usage policy: https://operations.osmfoundation.org/policies/tiles/.
- Open-Meteo: https://open-meteo.com/en/docs/geocoding-api, https://open-meteo.com/en/terms.
- Photon: https://photon.komoot.io/.
- GeoNames dump readme: https://download.geonames.org/export/dump/readme.txt; file sizes from HTTP Content-Length of cities500/1000/5000/15000.zip.
- Leaflet reference (keyboard options): https://leafletjs.com/reference.html.
- npm metadata for maplibre-gl 6.15.0, leaflet 1.9.4, @maplibre/maplibre-gl-leaflet 0.1.4; dist files from cdn.jsdelivr.net (sizes measured).
- mapcn: https://www.mapcn.dev, https://www.mapcn.dev/docs, search excerpts on 21st.dev (weak).
- LG Muenchen I, 3 O 17493/20 (Google Fonts): reported by https://thehackernews.com/2022/01/german-court-rules-websites-embedding.html and https://www.activemind.legal/guides/ruling-google-fonts/ (secondary sources; medium).
- Repo: `supabase/01-schema.sql`, `components/list-form.tsx`, `app/[locale]/browse/page.tsx`, `components/ui/`, `node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`, `docs/dark-mode-research.md`.
