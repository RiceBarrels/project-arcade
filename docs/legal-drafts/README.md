# Legal page drafts (terms and privacy, 12 languages)

- **Date:** 2026-10-20
- **Status:** machine-assisted draft — needs native-speaker review. Every file also needs lawyer review (see the DRAFT note at the top of each file). Nothing here has been reviewed by a native speaker or a lawyer.
- **Purpose:** ready to copy to `content/legal/<code>/terms.md` and `content/legal/<code>/privacy.md`. Format follows `docs/i18n.md` ("Legal pages") and was checked with the block parser in `components/legal/legal-page.tsx` and the frontmatter parser in `lib/legal.ts`: every language gives the same block structure as English.

## Files

| Code | Language | Files |
|---|---|---|
| en | English (source) | `en/terms.md`, `en/privacy.md` |
| zh | Simplified Chinese | `zh/terms.md`, `zh/privacy.md` |
| zh-hant | Traditional Chinese (Taiwan base) | `zh-hant/terms.md`, `zh-hant/privacy.md` |
| ja | Japanese (added 2026-10-21) | `ja/terms.md`, `ja/privacy.md` |
| es | Spanish (neutral Latin American) | `es/terms.md`, `es/privacy.md` |
| fr | French | `fr/terms.md`, `fr/privacy.md` |
| ar | Arabic (MSA, RTL) | `ar/terms.md`, `ar/privacy.md` |
| tl | Tagalog / Filipino | `tl/terms.md`, `tl/privacy.md` |
| vi | Vietnamese | `vi/terms.md`, `vi/privacy.md` |
| ko | Korean | `ko/terms.md`, `ko/privacy.md` |
| pt | Portuguese (pt-BR) | `pt/terms.md`, `pt/privacy.md` |
| ru | Russian | `ru/terms.md`, `ru/privacy.md` |

## Where the text comes from

- `en/*` is `docs/copy-en.md` section 8 (terms) and section 15 (privacy), laid out to match the live `/terms` and `/privacy` pages.
- `<code>/*` is section 8 and section 15 of `docs/copy-<code>.md`, copied verbatim (no new translation in these files). If a translation changes, change `docs/copy-<code>.md` and the page file together.
- `bun run i18n:check` fails when a `content/legal/<code>/*.md` page differs from its file here (since 2026-10-21). After changing a draft, tell 1号 to copy it to `content/legal`.
- Register: these pages use the formal form in every language (glossary section 4). Do not mix in UI strings, which are informal.

## Layout (same in every language)

Frontmatter `title` (translated) and `updated: 2026-10-20` (date of the English version; the page shows it in the reader's language), then a `::: draft` box and a `::: summary` box.

**terms.md:** numbered items 1 to 13 (bold lead, then text), then a `Contact: [contact email]` line, as in `content/legal/en/terms.md`.

**privacy.md:** 13 `##` sections in the English order:

1. What we collect (7 bullets; the Listings bullet names the city chosen from a public list of cities, since 2026-10-24; English only since 2026-11-02 for batch G: the meeting address, its coordinates, the wider-area choice and the public area and area name, with a [NEEDS REVIEW])
2. Where it is stored (the photo re-save and photo storage sentences, with a [NEEDS REVIEW] and a [TO CONFIRM], added 2026-10-24)
3. What other users can see (since 2026-10-24: the profile is visible to anyone, signed in or not; then three paragraphs with a translated DRAFT lead: "Your profile record is public", "Counts anyone can look up" and "Queues". The address, email and in-app messages sentences moved from the first paragraph to the end of the Queues paragraph. Since 2026-10-31 the Queues paragraph also has one sentence, with its own [NEEDS REVIEW], saying that an item out on loan shows everyone when it is expected back, with no names: it sits right after the queue_select [NEEDS REVIEW] marker and before "Photos you upload for a listing are public". In all 11 translations since 2026-10-31 (machine-assisted, not reviewed by a native speaker). Lawyer review needed)
4. Location and maps (DRAFT, needs review; added 2026-10-24): "What we store about location" (4 bullets), "Maps" (5 bullets), a Credits paragraph and a contact line with [contact email]. English since 2026-11-02 for batch G (all 11 translations follow since 2026-11-03, P2): "What we store about location" (4 bullets: meeting address, public approximate area, the approved borrower, older listings), a new "Your device location" block (3 bullets), "Maps" (6 bullets: the tile bullet now covers the listing-form preview, plus one on what the map shows and "Search this area"), Credits without GeoNames and with LocationIQ (Geoapify until the switch on 2026-11-02). Other G changes: the "exact address" sentence at the end of Queues, "How we use it", two address-service paragraphs in "Sharing" before Resend: Nominatim from the browser, then LocationIQ as the server-side backup (Geoapify until 2026-11-02, LocationIQ alone until 2026-11-03), a *Meeting addresses:* paragraph at the end of "Keeping and deleting data", and "Your choices". The English page files must ship only with batch G.
5. Analytics and cookies (DRAFT, needs review): 4 bullets, then a Cookies paragraph with 3 bullets (the third, the pa_access beta access cookie, added 2026-10-22); added and revised 2026-10-20, wording not final; one sentence pointing to "Location and maps" added 2026-10-24
6. How we use it
7. What we don't do (3 bullets)
8. Sharing (the "Map tiles (OpenFreeMap)" paragraph before the Resend paragraph, added 2026-10-24)
9. Keeping and deleting data (two paragraphs, *Feedback:* first; the deletion paragraph has the 30-day borrower rule and a [NEEDS REVIEW: legal claim] marker since 2026-10-24)
10. Your choices
11. Age
12. Changes
13. Contact

Messages batch (2026-11-05, all 12 languages, docs/copy-en.md section 39.18): section 1 gets an eighth bullet, "Messages and chats" (messages, conversations, blocks, read position), and longer Borrowing records and Reports bullets (loan cards, the report's message copy); section 3 gets two DRAFT-lead paragraphs after Queues, "Messages and conversations" (who can see a conversation, not end-to-end encrypted, moderators read only a reported message and the conversation around it, no read receipts) and "Blocking"; the meeting-address bullet in section 4 now says the address shows on the loan's card; section 5 strips conversation and member IDs; sections 6 and 10 add messaging and blocking; section 9's deletion paragraph covers blocks, read marks, loan cards and the report copy, followed by a new *Messages:* paragraph (no automatic expiry). The two owner-decided O6 facts (the moderator sentence and the *Messages:* paragraph) carry no marker.

Headings are translated; their order and count match English, so section N is the same section in every language.

## What is deliberately left out of the page files

- The translator-note paragraph inside each DRAFT blockquote (it stays in `docs/copy-<code>.md`).
- The owner/lawyer to-do line at the end of each section (internal; the live English page does not show it either).
- In terms item 12, the internal note "(one line, owner to confirm before launch)": the lead is just "Privacy.", as on the live English page.
- The "Last updated" line: the page component prints it from `updated`.
- The "unofficial translation, the English version applies" notice: the page component renders it from a dictionary key (wording per language in `docs/i18n-legal-notice.md`).

## Page language only (user decision, 2026-10-20)

The page files contain no English mixed into the running text: the DRAFT box starts with the translated marker in bold (the English "DRAFT — ..." sentence is removed), the Analytics heading carries only the translated "(draft, needs review)", and the English lead-ins of two markers are translated ("[TO CONFIRM from Vercel or the dashboard, not stated in the docs page above:" and "[TO CONFIRM / lawyer:"). The `docs/copy-<code>.md` files keep the English markers for tracing back to `docs/copy-en.md`, so for these few lines the page files and the copy files differ on purpose.

## Markers and placeholders kept on purpose

- The marker tokens: every `[TO CONFIRM`, `[NEEDS LAWYER CONFIRMATION: ...]` and `NEEDS REVIEW.`: these stay until the owner and a lawyer clear them. Do not publish while they are present.
- `[contact email]` and `[Link to privacy policy]`: the owner fills these in. `[contact email]` stays a literal placeholder, untranslated, until a dedicated project address exists; the owner's personal address must not be used on public pages. 1号 can turn `[Link to privacy policy]` into a link to `/<locale>/privacy`.
- `[message removed]`: since the messages batch (2026-11-05) the screen shows a translated label (dictionary key "[message removed]"; the database still stores the English text, `supabase/05-messages-and-deletion.sql`). Each translated privacy page quotes its language's translation of that key, square brackets kept, so the English literal no longer appears in the 11 translations. If the dictionary translation changes, change the privacy page with it. (Until 2026-11-05 it stayed in English as a database literal.)
- Product and file names (Supabase, Vercel, ca-central-1, supabase/*.sql paths, `user_id ON DELETE SET NULL`).

## Differences from content/legal/en (for 1号)

- `content/legal/en/privacy.md` is a byte copy of `docs/legal-drafts/en/privacy.md` (copied 2026-10-24 after the user approved the English draft; copied again 2026-10-31 after the items-on-loan sentence was added, on the user's decision, by the coordinator's request; copied again 2026-11-05 with the messages batch changes, on the coordinator's go, to ship in the same commit as the batch code), like every other language.
- The draft box: `content/legal/en/*.md` uses a shortened note ("DRAFT: needs review by a lawyer before launch. This is plain-language product copy, not legal advice."). The translations keep the full DRAFT note from `docs/copy-<code>.md` (English marker, translation, and the sentence about wording, jurisdiction, liability limits and age rules). Either shorten the translations or use the full note in English too; tell 7号 which.

## Counts to check after any edit

| File | DRAFT note | [TO CONFIRM | [NEEDS LAWYER CONFIRMATION | Other |
|---|---|---|---|---|
| terms.md | 1 | 0 | 1 | 13 numbered items, 1 [contact email], 1 [Link to privacy policy] |
| privacy.md (English and all 11 translations, map batch phase 2, 2026-12-25; docs/copy-en.md section 42.5) | 1 (plus "DRAFT" in the Analytics heading and in the Location and maps heading) | 13 | 0 | 13 `##` headings, 35 bullets (two new: what signed-in members see, and what the map tile service can tell), 3 [contact email], 46 [NEEDS REVIEW, 143 lines. Phase 2 adds the 13 approved changes of section 42.5 (exact meeting spots), and one sentence about the map's data request (owner, 2026-12-25), to the phase 1 text below. The other counts are as in the messages batch row. Translations machine-assisted, not reviewed by a native speaker or lawyer. |
| privacy.md (English and all 11 translations, map batch phase 1, shipped 2026-12-25 in commit 8f07d05; superseded by phase 2) | 1 (plus "DRAFT" in the Analytics heading and in the Location and maps heading) | 13 | 0 | 13 `##` headings, 33 bullets, 3 [contact email], 43 [NEEDS REVIEW, 141 lines (the local-copy paragraph of 2026-11-06 added 1 [NEEDS REVIEW and 2 lines to the row below). Phase 1 added one sentence (the list beside the map asks for the cards of the items in view) and corrected markers (supabase/26 and 27 applied, 05 and 13 run). The other counts are as in the row below. Translations machine-assisted, not reviewed by a native speaker or lawyer. |
| privacy.md (English, messages batch, 2026-11-05; superseded by the map batch phase 1) | 1 (plus "DRAFT" in the Analytics heading and in the Location and maps heading) | 13 | 0 | 13 `##` headings, 33 bullets, 3 [contact email], 2 [message removed] (each translation: 2 of its own translation of that label, 0 in English), 42 [NEEDS REVIEW, 4 "NEEDS REVIEW." inside a [TO CONFIRM] (unchanged), 8 bold "(DRAFT, needs review)." leads (was 6), 139 lines. All 11 translations have the same counts since 2026-11-05 (machine-assisted, not reviewed by a native speaker or lawyer). |
| privacy.md (English, batch G, 2026-11-03; Nominatim with LocationIQ backup; R4 fixes; home location change; superseded by the messages batch) | 1 (plus "DRAFT" in the Analytics heading and in the Location and maps heading) | 13 | 0 | 13 `##` headings, 32 bullets, 3 [contact email], 1 [message removed], 35 [NEEDS REVIEW (32 before the home location change of 2026-11-03), 4 "NEEDS REVIEW." inside a [TO CONFIRM] (Basic technical data, Cloudflare/IP retention, Nominatim/Fastly, LocationIQ). Since 2026-11-03 (P2) all 11 translations have the same counts (machine-assisted, not reviewed by a native speaker or lawyer). |
| privacy.md (translations before 2026-11-03, superseded by P2) | 1 (plus "DRAFT" in the Analytics heading and in the Location and maps heading) | 12 | 0 | 13 `##` headings, 26 bullets (old city-list text; kept here as history only) |

`updated` is 2026-12-25 in the English privacy page and all 11 translations (changed for the map batch phase 2; if phase 2 ships later, 3号 sets the real ship date at release; 2026-12-25 also for the map batch phase 1, shipped that day; 2026-11-06 for the next batch of section 41 and 2026-11-05 for the messages batch before that; 2026-11-03 before, for the home location change; terms stay 2026-10-20; still a draft date: set it to the real publish date before launch). When the English date changes, update all 11 files.
