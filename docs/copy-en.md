# Lanaut — English copy (v1 draft)

Voice: game-style, friendly, direct. No hype, no promises the site can't keep (the site handles no payments and no disputes in v1).

Button length (from 4号's button review, 2026-11-02): keep button labels to about 40 characters in English, and in translations where you can. Buttons are pills that wrap to at most two lines in a fixed 44px height, so much longer labels overflow at 320px.

## 1. Site name and tagline (DECIDED)

**Site name:** Lanaut
**Small line under the name:** alpha
**Tagline:** Borrow gear. Return gear. Repeat.

(Renamed on 2026-12-25 (owner): Lanaut, one word, capital L, no å; never translated. The logo's wordmark reads "Låna ut". The domain and the sender address stay project-arcade.ricebarrel.com. See section 43.)

**Alpha notice (footer or small banner):** Lanaut is in alpha. It's an early version, so features and data may change or be reset.
**Short form (badge tooltip):** Early version. Things may change.
**Longer form (about page or first visit):** You're early. Lanaut is an alpha community project, so expect rough edges, changing features, and the odd reset. Tell us what's broken or confusing with Send feedback (see section 19).

Short meta description (~150 chars): A non-profit community lending library for gear. Browse, queue up, borrow from people nearby, and pass it on. No ads, no site fees.

## 2. Homepage hero

**Headline:** Borrow it. Use it. Pass it on.

**Subhead:** A community lending library for gear. Browse what people near you are willing to lend, add it to your queue, and pick it up when it's your turn.

**Button:** List your gear  (the only button, in the filled primary style. "Browse the catalogue" was removed from the hero on 2026-11-01, when Browse merged into the home page.)

**Hero footnote:** Non-profit. No ads. No platform fees.

## 3. How it works

**Section title:** How it works

1. **Browse** — Find gear in the catalogue: tools, cameras, camping kit, games, instruments and more. Filter by category and area.
2. **Queue it** — Add what you want to your queue. If it's out on loan, you keep your place in line. When it's free, you're next.
3. **Borrow** — The lender approves your request and you agree a handoff time and place. Take it, use it, enjoy it.
4. **Return** — Bring it back in the condition you got it. The lender marks it returned and the next person in line is up.

**Closing line:** Got something gathering dust? [List it](/lending/new) and let someone else get some use out of it.

## 4. /lending/new page intro (the list form; the old /list address redirects here)

**Title:** List your gear

**Intro:** Got gear you're happy to lend? Add it here. It takes a couple of minutes: a title, a few photos, the condition it's in, and your area.

**Field helper text**
- **Free or fee:** Lending is free by default. If you'd like a small fee, you can set one. Any fee is agreed and paid directly between you and the borrower, not through this site.
- **Damage price:** What the borrower owes if the item comes back damaged or lost. Set it to something fair, like a repair cost or what it would cost to replace. Borrowers see it before they request.
- **Pickup area:** Pick a city or general area. Don't put your exact address in the listing.  (Retired with batch G: replaced by the meeting address field, section 37.1.)

**Reassurance line:** You approve every request. You can say no, and you can take a listing down at any time.

**Button:** Publish listing

## 5. Non-profit statement

**Title:** Not for profit. Just for lending.

This site is run as a non-profit community project. There are no ads, no platform fees, and no payments through the site. We don't take a cut of anything, and we don't sell your data. Lenders can choose to charge a small fee for an item; that's agreed and paid directly between the two people, not through the site.

The point is simple: lots of useful stuff sits unused, and lots of people need it for a weekend. We'd like to connect the two.

*(Note for owner: confirm before launch how the project is actually run and funded, and adjust the "no selling data" line to match the real privacy policy.)*

## 6. Damage price explainer

**Title:** What's a damage price?

Every listing has a damage price. It's what the borrower agrees to owe the lender if the item comes back damaged or lost.

- **Lenders** set it when listing. Make it fair: a repair cost or replacement value.
- **Borrowers** see it before requesting, so there are no surprises.
- **If something goes wrong,** the lender marks the item as damaged when it's returned, and the damage price applies.
- **Payment is between the two of you.** The site doesn't collect or hold money and can't force a payment. Talk it through, be reasonable, and settle it directly.

Normal wear and tear isn't damage. When in doubt, take photos at handoff and at return.

**Short version (for tooltips/checkout step):** Damage price: what you'd owe the lender if this comes back damaged or lost. Settled directly between you two.

## 6a. /lending/new damage price question

**Question title:** If this gets damaged or lost, what should the borrower pay?

**Input label:** Damage price
**Input hint:** Enter an amount. This is what the borrower agrees to owe you if the item comes back damaged or lost.

**Help text:** Think repair cost or replacement value, whichever is fair. Borrowers see this before they request, so a realistic number helps people say yes. The site doesn't collect this money. You and the borrower settle it directly.

**Validation:** Please enter a damage price, even a small one.

## 6b. Borrower confirmation checkbox

Shown on the request step, next to the item's damage price.

**Checkbox:** I understand that if this item comes back damaged or lost, I'll owe the lender the damage price of {amount}, and we'll settle it directly.

**Helper under checkbox:** The site doesn't take or hold any payment.

**Error if unchecked:** Please confirm the damage price to send your request.

## 6c. FAQ: damage price

**Who sets the damage price?**
The lender does, when they list the item. You'll see it on the listing before you request, so you always know it up front.

**Who collects the money? Does the site take payment?**
No. The site never collects, holds or passes on money. If an item is marked as damaged or lost, the borrower and lender settle the damage price directly between them. The site can't force a payment, so keep it friendly and be reasonable.

**How do I set a fair price?**
Use what it would cost to repair or replace the item, whichever is more realistic. If it's an older item, consider what a comparable used one costs. Setting it too high puts borrowers off; too low and you're out of pocket if something goes wrong. A short note on the item's condition in the listing helps both sides.

**What happens if nothing gets damaged?**
Nothing. The damage price is only owed if the lender marks the item as damaged or lost on return. If it comes back fine, the lender marks it returned OK and nobody pays anything. Normal wear and tear isn't damage.

## 7. Small UI strings (optional)

- Empty catalogue: Nothing here yet. Be the first to list something.
- Empty queue: Your queue is empty. Go find something good.
- Item available: Ready to borrow
- Item on loan: On loan. Join the queue.
- Request sent: Request sent. The lender will get back to you.
- Returned OK: Returned safe and sound. Nice one.
- Returned damaged: Marked as damaged. The damage price applies; sort it out with the lender.

## 8. /terms — short terms and disclaimer (DRAFT)

> **DRAFT — needs review by a lawyer before launch.** This is plain-language product copy, not legal advice. Wording, jurisdiction, liability limits and age rules must be checked by a qualified lawyer.

**Title:** Terms of use

**Last updated:** Oct 20, 2026

> **TODO before launch:** set the real publish date in "Last updated" on both the terms (section 8) and the privacy policy (section 15). Today's Oct 20, 2026 is a draft date. Update all translated copies too. From then on, change the date whenever the content changes.

**The short version:** This site helps neighbours lend gear to each other. We introduce you; the rest is between you and the other person.

1. **We're a bulletin board, not a lender.** The site is not the lender, the borrower, or a party to any loan. We only connect people.
2. **We don't hold items or money.** We never take possession of gear, and we don't collect, hold or transfer payments of any kind.
3. **We don't guarantee anything about items.** We don't inspect, verify or guarantee the condition, safety, quality or legality of any item, or the identity or reliability of any user. Listing descriptions are written by users.
4. **You must be 18 or older** to create an account, list items or borrow.
5. **Use at your own risk.** You are responsible for deciding whether to lend or borrow, for using items safely, and for following any rules that apply to you. Check items before use and don't lend or borrow anything unsafe or illegal.
6. **Damage price is settled between you.** If an item comes back damaged or lost, the borrower and lender settle the damage price directly. The site doesn't collect it, enforce it or resolve disputes about it.
7. **Be a decent human.** No fake listings, harassment, or anything illegal. We may remove listings or accounts that break these rules.
8. **Reporting.** If a listing or a user looks abusive, unsafe or fake, use the Report button. We'll review reports, but we can't promise to act on every one or to resolve disputes between users. For bugs and ideas, use Send feedback instead.
9. **Changes.** We may update these terms. Continuing to use the site means you accept the current version.
10. **Not allowed in v1.** To keep things safe, these categories can't be listed for now: power tools, vehicles, climbing gear, and medical equipment. We may remove listings in these or other high-risk categories.
11. **Lenders are responsible for item safety.** If you list something, you confirm it's safe to lend and accurately described. Borrowers are responsible for using it safely while they have it.
12. **Privacy (one line, owner to confirm before launch).** We only collect what's needed to run the site, and we don't sell your data. [Link to privacy policy]
13. **Non-profit.** The site is non-profit. The site itself charges no fees, shows no ads, and takes no payments. Lenders may choose to charge a small fee for an item; any fee is agreed and paid directly between lender and borrower, not through the site. [NEEDS LAWYER CONFIRMATION: wording on fees.]

**Contact:** [contact email]

*(Owner/lawyer to-do: liability limitation and indemnity wording, governing law, age requirement per jurisdiction, privacy policy link, how the non-profit is legally organised, dispute handling.)*

## 9. Report button and dialog

**Button label:** Report
**Button tooltip:** Something wrong with this listing or user? Let us know.

**Dialog title:** Report this {listing / user}

**Intro:** Thanks for flagging it. Tell us what's wrong and we'll take a look.

**Reason (select one):**
- Unsafe or dangerous item
- Illegal or prohibited item
- Fake or misleading listing
- Item not as described
- Harassment or abuse
- Spam
- Something else

**Details field label:** Anything else we should know? (optional)
**Details placeholder:** What happened? Keep it factual.

**Buttons:** Send report / Cancel

**Confirmation:** Report sent. Thanks for helping keep Lanaut friendly.

**Confirm prompt before sending:** Send this report? We'll review it, but we may not be able to reply to you personally.

**Fine print under the dialog:** We review reports as a small non-profit project, so replies may take a while. For emergencies, contact your local emergency services, not us. Found a bug or have an idea instead? Use Send feedback.

## 10. Queue response window (48h)

**Notice to the next borrower in the queue (when an item becomes available):**
You're up next! Reply within 48 hours to claim this item. If we don't hear from you, it moves to the next person in the queue.

**Banner in the queue list (for the person whose turn it is):**
Your turn: {item}. Respond within {left} to keep your spot.

**Buttons:** Claim it / Pass for now

**Countdown low (under 6h):** Last call: {left} left to respond.

**Expired message:** Time's up. This one moved on to the next person in the queue. You can rejoin the queue any time.
(Messages batch: becomes "Time's up. This one moved on to the next person in the queue. You can join the queue again later.", because joining is now limited to 3 times per item in 7 days; section 39.16, item 12.)

**Explainer (queue page / FAQ):**
Why 48 hours? So items don't sit idle while people are away from their phones. When it's your turn you have 48 hours to respond. Miss it and the item passes to the next person; you can always rejoin.
(Messages batch: the last sentence becomes "Miss it and the item passes to the next person; you can join the queue again later.", for the same reason as the expired message above; section 39.16, item 13.)

## 11. Safety responsibility checkbox

Shown to the borrower when requesting (and to the lender when listing, adjusted wording).

**Borrower checkbox:** I'm responsible for the safety of this item while I have it. I'll check it before use and use it appropriately.

**Lender checkbox (on listing):** I've checked that this item is safe to lend and that my description is accurate to the best of my knowledge.

**Error if unchecked:** Please confirm to continue.

**Sub-line under the checkbox:** The site doesn't inspect or guarantee items. Check it over before it goes out, and again before you use it.

## 12. 18+ confirmation

**Sign-up checkbox:** I'm 18 or older.

**Helper text:** You must be at least 18 to use this site.

**Error if unchecked:** You need to be 18 or older to join.

**Alternative combined line at sign-up:** I confirm I'm 18 or older and I agree to the [Terms of use](/terms).

## 13. Return marking: OK / Damaged

Shown to the lender when the borrower hands the item back.

**Prompt title:** How did it come back?

**Intro:** Check the item and tell us. This closes the loan.

**Option 1 — OK**
- **Label:** Returned OK
- **Description:** Everything's fine. Nobody owes anything.
  (Messages batch: becomes "Everything's fine. No damage price is due.", because a fee agreed between the two people can still be owed; section 39.16, item 8.)
- **Confirmation:** Marked as returned OK. Thanks for lending!

**Option 2 — Damaged or lost**
- **Label:** Damaged or lost
- **Description:** The item came back damaged, or didn't come back. The damage price of {amount} applies.
- **Note field label (required):** What happened?
- **Note rule:** The note is required when reporting damage: at least 10 characters.
- **Error if too short:** Please describe the damage in at least 10 characters.
- **Note placeholder:** e.g. cracked screen, missing parts
- **Reminder:** You and the borrower settle this directly. The site doesn't collect or hold payment. Photos from handoff and return can help.
- **Confirmation:** Marked as damaged. The damage price of {amount} applies; sort it out with the borrower.

**Normal wear note:** Normal wear and tear isn't damage.

**Borrower-side notification (OK):** {Lender} marked your return as OK. All done. Nice one.

**Borrower-side notification (damaged):** {Lender} marked this return as damaged. The damage price of {amount} applies. Please get in touch with them to settle it.

**Confirm dialog before saving "Damaged":** Mark as damaged? This tells the borrower the damage price applies. You can add a note on what happened.
**Buttons:** Mark as damaged / Go back

## 14. Illustration briefs (for SVG, no emoji anywhere)

Style (updated 2026-11-01): the existing illustrations keep their drawing as described below. No shadows of any kind (no drawn offset shapes, no CSS shadows on the illustration frame). They always use the light-theme colours, also in dark mode (the illustration frame has a .theme-light scope); colours come only from the theme tokens in app/globals.css (currentColor or token fills). Thick outlines are allowed in our own SVGs. In dark mode, the area that holds an illustration gets the light-theme background, so the illustration looks the same as in light mode; the rest of the card stays dark. No gradients, no glow. No emoji in copy or UI; use Lucide icons or these SVG illustrations instead.

**Homepage hero:** A lending counter with a tent, a toolbox and a camera sitting on top, ready to borrow. (Updated 2026-12-25 to match the drawing in components/illustrations/hero.tsx.)

**Step 1, Browse:** A grid of catalogue cards (a tent, a ball, a box, a mug and a guitar), with a big magnifying glass zooming in on a game (a play button). (Updated 2026-12-25 to match components/illustrations/step-browse.tsx.)

**Step 2, Queue it:** Three figures, growing in size, stand in a line toward a box with a lid. (Updated 2026-12-25 to match components/illustrations/step-queue.tsx.)

**Step 3, Borrow:** Two people stand face to face and pass a taped box between them, with a curved arrow above showing which way it goes. (Updated 2026-12-25 to match components/illustrations/step-borrow.tsx.)

**Step 4, Return:** A parcel box ringed by a big circular return arrow, with a check mark badge. (Updated 2026-12-25 to match components/illustrations/step-return.tsx.)

**Empty catalogue:** An empty cabinet with two bare shelves, and a magnifying glass showing a question mark. (Updated 2026-12-25 to match components/illustrations/empty-search.tsx.)

**Empty queue:** Two queue posts joined by a drooping rope, with nobody in line, and an arrow pointing onward. (Updated 2026-12-25 to match components/illustrations/empty-queue.tsx.)

## 15. Privacy policy (DRAFT)

> **DRAFT — needs lawyer review.** Factual description of how the site works, written as plain-language copy, not legal advice. Items marked **[TO CONFIRM]** have not been confirmed by the owner. Do not publish until confirmed and reviewed.

**Title:** Privacy policy

**Last updated:** Dec 25, 2026

> **Messages batch:** the changes for messages, chats, loan cards and blocking (section 39.18) are in this section since 2026-11-05, and in docs/legal-drafts and content/legal in all 12 languages. They ship with the messages batch code.

> **Next batch (section 41.5):** the paragraph about the copy of pages kept on the device (after the local storage paragraph) is in this section since 2026-11-06, and in docs/legal-drafts and content/legal in all 12 languages (translated the same day after 4号's check of the English, machine-assisted). It ships with the next batch code.

> **Map batch (section 42.5):** phase 1 shipped on 2026-12-25 (commit 8f07d05) with one sentence about the list beside the map (on a computer it asks our site for the cards of the items in view) and corrected markers (supabase/26 and 27 applied, 05 and 13 run). Phase 2 adds the 13 approved changes for exact meeting spots (approved by the owner on 2026-12-21 and translated the same day, machine-assisted) and one sentence about the map's own data request (approved by the owner on 2026-12-25 and translated the same day, machine-assisted; see section 42.5). They are in this section, and in docs/legal-drafts and content/legal in all 12 languages, laid on the shipped phase 1 text on 2026-12-25. They ship with phase 2.

> **TODO before launch:** set the real publish date in "Last updated" on both the terms (section 8) and the privacy policy (section 15). Today's Oct 20, 2026 is a draft date. Update all translated copies too. From then on, change the date whenever the content changes.

**The short version:** We collect what we need to run the lending library, store it with our database provider, and don't use it for advertising.

### What we collect
- **Account details:** your email address (verified at sign-up) and sign-in information.
- **Profile:** display name, city or area, and any other profile details you choose to add.
- **Listings:** titles, descriptions, categories, condition, the meeting place you confirm on a map (its exact coordinates) and the address text for it, whether you chose a wider area, the approximate area and area name worked out from them, prices you set (fee and damage price) and the photos you upload. See "Location and maps" below. [NEEDS REVIEW: based on the item_locations table and the items columns approx_lat, approx_lng, approx_step and city in supabase/23-item-locations.sql (applied).]
- **Borrowing records:** requests, queue entries, approvals, handoff and return markings (OK or damaged), and related notes. Either of you can mark the handoff, the borrower can mark the item as returned, and the lender can answer that it isn't back yet; we store who marked each step and when, including a handoff that was undone. Each step also shows as a loan card in your conversation with the other person: which step, the item's name, who tapped it and when. [NEEDS REVIEW: based on the loans columns handed_off_by and borrower_returned_at and the loan_cards table in supabase/27-loan-cards.sql, applied.]
- **Messages and chats:** the messages you send and receive (the text, who sent it and when) and your chats, which we call conversations here: one per pair of members. For each conversation we store its two members, who started it, how (with a message, a request or by joining a queue) and when; this is how the daily limit on new conversations is counted. We also store the members you block, and how far you have read in each conversation, only to count your unread messages. [NEEDS REVIEW: based on the conversations, conversation_reads and blocks tables and the new messages columns in supabase/26-conversations.sql, applied.]
- **Reports:** reports you send, and reports made about you or your listings. A report can point to one message. Then a copy of that message's text is kept with the report, also if its sender later deletes their account. [NEEDS REVIEW: based on the reports columns reported_message_id and message_snapshot in supabase/26-conversations.sql, applied; owner decision O4, 2026-11-04.]
- **Feedback:** if you use Send feedback, we store your message, the type you chose (bug, idea or other), the page you were on, and a short note about your browser. If you're signed in, it's linked to your account. If you add a reply contact, we store that too. [TO CONFIRM: exact fields, based on supabase/08-feedback.sql, which did not exist yet when this was written.]
- **Basic technical data:** when you visit, our hosting and analytics providers process basic technical information, such as the pages you view, your approximate location (country or region), and your browser and device type. See "Analytics and cookies" below. [TO CONFIRM: server logs and IP address handling by Vercel and Supabase. NEEDS REVIEW.]

### Where it is stored
Your account, profile, listings, borrowing records, messages, conversations and photos are stored with Supabase (database, authentication and file storage). The data is stored in Canada (Supabase region ca-central-1). The website is hosted on Vercel. Before a photo is uploaded, your browser re-saves it as a new image file, which removes the hidden data a photo can carry, such as its GPS position and camera details. Photos stay stored until you remove them from the listing, delete the listing, or delete your account. [NEEDS REVIEW: based on components/listing/photos.ts (the photo is redrawn onto a canvas and saved as a new JPEG) and the photo clean-up in components/listing/actions.ts, components/loans/actions.ts and components/settings/actions.ts.] [TO CONFIRM: test with a real phone photo that has a GPS position.]

### What other users can see
Your public profile is visible to anyone, whether or not they are signed in. It shows your display name, city or area (if you add one), bio, the month and year you joined, and your listings with their photos. It also shows simple counts: how many items you have listed, lent out and borrowed, how many came back OK, and how many were damaged or lost (as lender and as borrower). It does not list who you lent to or borrowed from. [NEEDS REVIEW: checked against components/profile-stats.tsx and the profile page on 2026-10-20; recheck if the profile changes.]

**Your profile record is public (DRAFT, needs review).** The record behind your profile can be read by anyone, including people who are not signed in. It holds your display name, city or area, bio, the link to your avatar image if you have one, the date you joined, and whether you confirmed that you are 18 or older and when you confirmed it. Do not put anything in your bio or city that you don't want public. [NEEDS REVIEW: based on the profiles table and the policy profiles_select (using true) in supabase/02-rls.sql, and the SELECT grant on profiles to anon in supabase/09-table-grants.sql. Whether the age confirmation and avatar link should stay in the public record is an owner decision; nothing was changed in the database.]

**Counts anyone can look up (DRAFT, needs review).** For any member, anyone can look up these counts: items they have listed that are not hidden; loans they completed as a lender; their lent items that came back damaged or lost; and, as a borrower, items they returned OK and items they returned damaged or lost. [NEEDS REVIEW: based on the function profile_stats in supabase/06-queue-fixes.sql, which is executable by anon and authenticated (supabase/09-table-grants.sql); 6号 confirmed it is intentionally public, including the borrowed-damaged count.]

**Queues (DRAFT, needs review).** The owner of an item can see who is waiting in the queue for it, and the note on each queue entry, if there is one. Other members cannot see each other's queue entries. How many people are waiting for an item is public. [NEEDS REVIEW: based on the policy queue_select in supabase/02-rls.sql and the function item_queue_length in supabase/01-schema.sql, executable by anon.] If an item is out on loan, its page shows to anyone when it is expected back, without naming the people involved. [NEEDS REVIEW: based on the function item_return_time in supabase/16-loan-return-date.sql, executable by anon; it returns only the return time and whether both people agreed, never a name, a loan or a message.] Photos you upload for a listing are public: anyone who has the link to a photo can open it, whether or not they are signed in. [NEEDS REVIEW: based on supabase/03-storage.sql, where the item-photos bucket is public.] Don't put an exact address in a listing's title or description: the meeting address field is the place for it, and only the borrower you approve sees it. [NEEDS REVIEW: replaces "Your exact address should not be put in listings." for batch G.] Signed-in members can see the exact meeting spot of each of your listings as a pin on a map (not the written address), unless there is a block between you; see "Location and maps". [NEEDS REVIEW: item_spots in supabase/31-exact-spots.sql.] Your email address is never shown publicly or to other members.

**Messages and conversations (DRAFT, needs review).** Any signed-in member can message any other member. A conversation, with its messages and loan cards, can be seen on the site only by its two members. Messages are not end-to-end encrypted: the people who run the site can read them in the database. [NEEDS REVIEW: based on the row-level security of conversations, messages and loan_cards in supabase/26-conversations.sql and 27-loan-cards.sql, applied.] Moderators read a reported message and the conversation around it in the Supabase dashboard; other conversations are not read unless the law requires it. There are no read receipts, typing indicators or online status: the other person is not told when you read their messages. [NEEDS REVIEW: messages batch, plan sections 1.11 and 4.12; recheck when live updates are added.]

**Blocking (DRAFT, needs review).** You can block any member. Then neither of you can message the other, ask to borrow the other's items or join the other's queues. Open requests between you are closed, and your places in each other's queues end. If you are the lender on a loan that isn't handed over yet, it is cancelled and your meeting address stops showing. Loans where you are the borrower, and loans already handed over, keep working through their cards until they end; for an item you lent that is already handed over, the borrower still sees your meeting address until the loan ends. The person you block can still see your public profile and listings, read your past messages and report you. We don't send them a notice, but they may notice, because their messages, requests and queue joins to you stop going through. [NEEDS REVIEW: based on block_member in supabase/26-conversations.sql (applied) and section 1.8 of the messages plan.]

### Location and maps (DRAFT, needs review)

**What we store about location**
- When you list an item, you pick a meeting place: the spot where you hand it over, such as a library, a park entrance or your door. You move a map under a fixed pin and confirm the spot. You can search for a place or start from your current location, and the map can also open on your current area by itself (see "Your device location" below). We then fill in an address for that spot, which you can edit, for example "Library, north door". We store the spot you confirm (its exact coordinates; if the map was on your current position and you confirmed it there, that is where you were), the address text and whether you chose a wider area. Through the site only you can read the address text (the borrower you approve gets it, see below), and signed-in members see the spot itself (see below). The people who run the site can read the database. [NEEDS REVIEW: based on the item_locations table (owner can read only their own rows, written only through set_item_location) in supabase/23-item-locations.sql (applied), and the map picker on the listing form (changed 2026-11-02: the stored point is the confirmed spot, no longer the address service's point; changed 2026-11-03: the map can open on the current position by itself, zoomed out, owner decision D5; since supabase/31-exact-spots.sql, item_spots gives signed-in members the point of every listing on the public map, never the address text).]
- From the spot you confirm we work out a public approximate area and an area name (such as a neighbourhood and a city). Anyone can see them, including visitors who are not signed in, and visitors who are not signed in see only the area, never the spot. The area sits on a grid that is shifted by a secret amount fixed for each lender, so the point shown can be up to about 1.5 km from your meeting place, or about 7 km if you choose a wider area. The wider area changes only what is shown to people who see the area instead of the spot (see the next point). Several listings at the same place share one area. If no neighbourhood or town name is found for your spot, the wider area is used automatically. Your public profile shows the area names of your listings (not ones you've taken down) together with your name. [NEEDS REVIEW: based on location_offsets, item_location_cell and the items columns approx_lat, approx_lng, approx_step and city in supabase/23-item-locations.sql (applied), and the labelling steps in components/listing/actions.ts; what signed-in members see instead: supabase/31-exact-spots.sql; the profile lists only listings anyone can see, each card with its area label (app/[locale]/profile/[id]/page.tsx, components/item-card.tsx).]
- Signed-in members can see the exact spot you confirmed for each of your listings on the public map, including items that are out on loan (not listings you have taken down). It is shown as a pin on the home map and on the item page, which also shows your display name, and their browser receives the spot's exact coordinates as you confirmed them, not just a picture of a map. They don't get the address text. Anyone who signs up with an email address and confirms they are 18 or older can become a member, and a member can collect the exact spots of all listings in bulk, not only look at them one at a time. If you block a member, or they block you, they see only the approximate area of your listings, like a visitor who is not signed in. A block doesn't take back a spot they have already seen, and they could still see it by signing in with another account. This applies to every listing with a meeting place, including listings made before this change; there is no setting to turn it off for one listing. The spot is often a home. If you'd rather members didn't see your door, choose a public place, such as a library or a park entrance: you can change a listing's meeting place at any time, and the old spot is overwritten (see "Keeping and deleting data"). [NEEDS REVIEW: based on item_spots in supabase/31-exact-spots.sql (signed-in members who confirmed 18 or older, not anonymous users; listings whose status is not hidden and that have a public area; no block either way between the member and the lender, 26's _blocked; up to 1000 listings per call; returns the item id and the point at full stored precision, no address), lib/data/spots.ts, components/catalogue/map-panel.tsx and app/[locale]/item/[id]/page.tsx.]
- The borrower you approve gets the exact address as text on that loan's card in your conversation with them, from the moment you approve while the item is approved or handed off; the card itself stores no address. It is the address at the time you approved: if you change it later, they see the change only if you tap "Share updated address". Once the item is returned, or the request is declined or cancelled, they can no longer see the address on the site, but they may have noted it down. Like other signed-in members, they can see the spot on the map while the listing is on it, unless there is a block between you (see above). [NEEDS REVIEW: based on loan_meeting_places, loan_meeting_place and share_meeting_place in supabase/23-item-locations.sql (applied); the card reads the borrower's copy and stores no address (messages plan 1.14, supabase/27-loan-cards.sql, applied); the last sentence replaces "They never get the coordinates." for supabase/31-exact-spots.sql.]
- Listings made before meeting addresses were added have no meeting area until you add one. They still appear in the list and in search, but not on the map. The city or area you type on your profile is not used for the map. [NEEDS REVIEW]

**Your device location**
- On the home page, we ask your browser for permission to use your location when the page opens, once it has loaded and not while the welcome screens are showing. We don't ask there if, on this device, you said no before (to that question or to one of the buttons below) or an earlier question got no answer. Your device remembers this only while your browser keeps this site's data: Safari may clear it after about a week without a visit, and private windows forget it when they close. Your browser may also ask again on later visits by its own rules (Safari does, unless the site is set to Allow in its settings). When you tap "Near me" or "Use my current location", we ask your browser for your position. "Nearest" does the same only when your position isn't already known in that tab; otherwise it uses the known one. If an earlier question, such as the home page's, is still waiting for your answer, a tap waits for that answer instead of asking a second time. You can say no and everything else still works, and you can turn it off again in your browser or device settings. [NEEDS REVIEW: the home page asks on open, owner decision 2026-11-03; the skip flag is the pa:location-ask entry in local storage (components/my-position.ts); Safari's clearing after 7 days without a visit is its tracking prevention; the buttons: 4号 verification 2026-11-03, checked against components/my-position.ts (readPosition), sortable-grid.tsx, area-map.tsx and listing/address-field.tsx: Nearest uses a position already known in the tab, Near me and "Use my current location" always call readPosition, and a tap joins a request that is still open (for up to 30 seconds).]
- Both maps (the home map and the map on the listing form) can show your current position as a dot. The dot appears by itself when a map opens if you said yes to location on this site in this tab (including on the home page), or if your browser reports that you have already allowed it; otherwise only after you tap "Use my current location" or "Near me". Your position is kept in that tab's memory until you close or reload the tab, and is used for the maps, the "Near you" row and the Nearest sort. It is never sent to us, never stored and never put in the page address. [NEEDS REVIEW: position dot on both maps, added 2026-11-02; checked on the G build 2026-11-03 (4号, R4 item 8): with permission granted, opening the Map tab starts watchPosition, and no request URL or body carried the (fake) position in any scenario; the address bar stays ?view=map. Kept in the tab's memory and used for Near you: home location change, 2026-11-03.]
- If you have said yes to location on this site, the Map tab on the home page opens centred on your area, rounded to about 11 km, and zoomed out far enough to show at least the nearest item, as the map shows it (its pin or its area); this is worked out in your browser. The map tile service (OpenFreeMap) can then tell your rough area from the map tiles it sends. On a computer, the list beside the map also asks our site for the cards of the items in view, so our site can tell which items your map shows, and from that your rough area. In the same case, the map on the listing form opens on your current area by itself, zoomed out to street-area level, and you need to zoom in before "Use this spot" works. OpenFreeMap can then tell roughly where you are (to within a couple of kilometres) from the map tiles it sends for that area. Your position itself is never sent to us. [NEEDS REVIEW: listing map opens on the current area when permission is already granted, user decision 2026-11-02 after 4号's review; it opens zoomed out and needs a zoom-in before "Use this spot", owner decision D5 2026-11-03; the home map centres on the position rounded to 0.1 degrees, at zoom 10 or less, 2026-11-03 (components/area-map.tsx); since supabase/31 the nearest item is measured to the map's points, which are exact spots for a signed-in member (meCamera in components/area-map.tsx); the list beside the map: the ids of the items in view (up to 200) go to loadMapCards in components/catalogue/map-cards.tsx, called from components/catalogue/map-view.tsx.]
- "Near me" on the map, the "Near you" row on the home page and the Nearest sort: your position stays in your browser and is never sent to us or stored. Your browser works out distances from the public approximate areas of listings already on the page, also when you are signed in: "Near you" shows up to 12 of the newest 120 listings whose area is within 50 km of you, nearest first; Nearest sorts the newest 60 that match, or every item in a map area you chose. When your position is known, lists of results open sorted by Nearest. When you tap "Near me", the map moves to your area, so the map tile service sees that area, as it does for any map view. The photos of the listings shown, and their pages if you hover over or tap one, load from our site as they do for any listing on screen, so which listings you were shown can hint at your rough area. [NEEDS REVIEW: Near you and Nearest as the default when a position is known, home location change 2026-11-03 (lib/location.ts, components/catalogue/home-shelves.tsx and sortable-grid.tsx); cards ordered by position do not load their pages ahead of time when they come into view. Checked 2026-12-20 against supabase/31: Near you (places from items.approx in app/[locale]/page.tsx), Nearest and the distance badge (byDistance on approx in lib/location.ts) use the public areas for everyone; the Near me button moves the map to the position rounded to 0.1 degree (nearMeView in components/area-map.tsx) and uses no item points.]
- "Use my current location" on the listing form: the map moves to your position; nothing is sent yet. When you tap "Use this spot", the spot under the pin (which can be your current position) becomes the listing's meeting point (it is stored when you publish or save the listing), and a rounded version of it (about 110 m or less) is sent to the address service (see "Sharing") to find the street (or, if that service is unavailable or switched off, through our server to the backup service), and the exact spot goes to our server to work out the public area. [NEEDS REVIEW: based on the Near me button and the sort (components/area-map.tsx), the map picker on the listing form (changed 2026-11-02) and app/api/geocode/route.ts.]

**Maps**
- When a map is shown, your browser loads map tiles from OpenFreeMap. That service can see your IP address, your browser type, our site's address (not the page), and which part of the map you are looking at. We do not send it your account or listing data. See its terms at openfreemap.org.
- Map tiles load only when you open the Map tab or a map link; when you are signed in and open the page of an item whose exact spot you can see (its map loads with the page); and on the listing form while one of its maps is on screen: the meeting-place map (on a computer as soon as the form opens, on a phone at the meeting-place step) and, on a phone, the overview's preview of the public area, which is where editing a listing opens. Otherwise no map request is made, and the List tab shows the same items as text. [NEEDS REVIEW: checked on the G build 2026-11-03 (4号, network check); the phone overview case added after the G review (F14, components/list-form.tsx and components/listing/area-preview.tsx); the item page's map added with supabase/31 (components/item-spot-map.tsx), not covered by a network check yet.]
- When you are signed in, the map on an item page opens centred on that item's exact meeting spot, and on the home map you can zoom in to street level around the pins. The map tiles OpenFreeMap sends for those views tell it, together with your IP address, the area around the spot you are looking at: an area about two kilometres across or less. It doesn't get the exact point, the address or which listing it is. [NEEDS REVIEW: OpenFreeMap's tile description (tiles.openfreemap.org/planet, read 2026-12-20) has maxzoom 14, so closer views reuse zoom-14 tiles, about 2.4 km across at the equator and smaller towards the poles; the item page's map opens at zoom 16 on the spot (START_ZOOM in components/spot-map.tsx) and the home map goes to zoom 18 for exact spots (SPOT_MAX_ZOOM in components/area-map.tsx). Not covered by a network check yet.]
- On the map, a signed-in member sees each item as a pin at its exact meeting spot (as an approximate area if there is a block between them and the lender), and a visitor who is not signed in sees each item as an approximate area. Either way, items are grouped when several are close together, and the map never shows a meeting address. Search words, the category and the Free and Ready to borrow filters apply to the map as they do to the list. If you tap "Search this area", the page address includes the edges of the visible map area, rounded to about half the visible width; page addresses are sent to our analytics without that part (see "Analytics and cookies"). A page address with those edges still reaches our hosting and database providers like any page request, and may appear in their logs. So does the address of the request the map sends to our site for its items, which carries the same edges, search words and filters. Each holds the area you chose, not your position, and nothing adds it by itself. [NEEDS REVIEW: whether the hosting and database logs keep page addresses and the map's requests has not been checked; the map's request is /api/map-view with the page's own query plus the page language (MapLoader in components/catalogue/map-view.tsx, app/api/map-view/route.ts).] [NEEDS REVIEW: based on map_points in supabase/23-item-locations.sql (applied), item_spots in supabase/31-exact-spots.sql, components/area-map.tsx, components/catalogue/map-panel.tsx and the bbox rounding in batch G.]
- OpenFreeMap serves its tiles through a content delivery network (Cloudflare), so your request passes through it. [NEEDS REVIEW: tiles.openfreemap.org answered with "server: cloudflare" in the 2026-11-03 network check.] [TO CONFIRM: where Cloudflare processes requests, and how long OpenFreeMap or Cloudflare keep IP addresses; we do not know. NEEDS REVIEW.]
- The map service is run by a third party and comes without a service guarantee. If it is unavailable, the map will not load and you can use the list instead.
- The map host set no cookies in our check. [NEEDS REVIEW: network check of the G build on 2026-11-03 (4号); recheck if the map service changes.]

**Credits.** Map data comes from OpenStreetMap contributors and OpenMapTiles, served by OpenFreeMap. Address search uses OpenStreetMap's Nominatim service, with LocationIQ.com as a backup. Addresses and area names come from OpenStreetMap data (© OpenStreetMap contributors, ODbL 1.0).

Questions about maps or your location data: [contact email].

### Analytics and cookies (DRAFT, needs review)
We use Vercel Web Analytics to count visits to pages, so we can see which parts of the site are used. Based on Vercel's documentation (docs "Privacy and Compliance", last updated 2026-06-26):
- It does not use third-party cookies. Visitors are told apart by a hash created from the incoming request.
- The visitor session information is not stored permanently; it is discarded after 24 hours.
- It does not collect information that would let anyone follow you across different websites or apps, and it is used for combined statistics only.
- Each page view can include: the time, the page path, the referring page, approximate location (country, region, city), operating system and version, browser and version, and device type (mobile, tablet or desktop).

Before a page view is sent, we remove item, conversation, loan and member IDs from the page path, and we remove query parameters and anything after a # sign. Links from our emails (the /auth/... pages that open when you click a sign-up or password-reset link) are not reported at all, and other pages are reported by their path only, such as /en/login. When the home page is opened with a search or filters, the view is reported as /{language}/results/ followed by the category, "free" or "ready", "search" if words were typed and "area" if a map area was chosen, never the words or the area itself. We don't send your user ID. We can't change the referring page, which the analytics tool includes by itself. [NEEDS REVIEW: based on the builder's check of the code on 2026-10-20; the /results/ path from 4号's check of the G build on 2026-11-03; conversation and member IDs (/messages/{id}, /messages/with/{id}) from 4号's check of scrubUrl in components/analytics.tsx for the messages batch on 2026-11-05.]

We don't use this to show ads, and we don't sell it.

Cookies: the site sets only cookies it needs to work (two kinds, plus a third during the private beta).
- A sign-in cookie, set by our sign-in provider (Supabase), keeps you signed in. It can be split into several parts.
- A language cookie remembers the language you chose. It lasts 1 year.
- While the private beta password is switched on, an access cookie called pa_access remembers that you entered the password. It lasts 30 days and contains no personal information. We stop setting it when the password is switched off. [NEEDS REVIEW: checked in code on 2026-11-03 (4号, R4 item 14): pa_access lasts 30 days (lib/access.ts) and is set only by /access/check when SITE_ACCESS_PASSWORD is set; the language cookie lasts 1 year (components/locale-switcher.tsx).]

The site also stores your vibration setting, your theme choice (Light or Dark; nothing is stored if you leave it on System), your progress through the welcome screens, whether the home page should skip asking for your location (set when you say no or a question gets no answer, removed when you say yes; it holds no position) and, after an address lookup, the time of the last lookup (so lookups stay at least a second apart) in your browser's local storage on your own device. For the current session it may also note that lookups switched to the backup service. These are not cookies and are not sent to us. [NEEDS REVIEW: the two lookup entries from 4号's check of the G build on 2026-11-03; the location entry (pa:location-ask) from the home location change, 2026-11-03.]

While you are signed in, the site also keeps a copy of the item pages you looked at (the last 20, and only listings anyone can see) and of your Me, Lending and Queue pages in your browser's local storage on your device, so it can show that copy, dimmed, while a page loads. The copy holds your own profile (display name, city, the date you joined, bio and stats), what each item showed (title, status, category, condition, fee and damage price, description, and the public area text with the size of its circle), the stage and item title of each of your loans, the title, category and status of each of your listings, the stage of each item you are queued for (waiting, your turn, time's up or claimed) with its title and category, when you last saw each page, a scrambled form of your user ID and of each saved item page's ID (to tell whose copy it is and which item it belongs to), and the web address of each item's first photo. That address is public and contains the lender's and the item's internal IDs. For a listing anyone can see, it is the same address the item page shows to every visitor. The copy doesn't hold other members' names, messages, meeting addresses or coordinates, your location, countdowns, return times, your place in a queue or how many people are waiting. Nothing is kept while you are signed out. On this device, all of it is deleted when you sign out, when you delete your account, and when another member signs in here. If you delete your account, a copy on your other devices is deleted the first time the site is opened there after your sign-in has ended, which can take up to about an hour. A copy is never shown more than 7 days after you last saw that page, and an older copy is deleted the next time you open the site; if you don't open the site again, it stays until your browser clears this site's data. It is not a cookie and is not sent to us. [NEEDS REVIEW: from docs/next-batch-plan.md, part C ("Answers to 5号's cache questions" and the allow-lists), checked against lib/last-seen.ts and components/last-seen/ by 1号 and against part C by 4号 (S1, S2, M1, M3; S3 iii on when old copies are deleted), 2026-11-06. "Up to about an hour" assumes the default sign-in token lifetime of 3600 seconds.]

We don't set advertising or cross-site tracking cookies. [NEEDS REVIEW: based on the builder's check of the code on 2026-10-20; recheck when anything is added.] The map is covered in "Location and maps" above.

[TO CONFIRM from Vercel or the dashboard, not stated in the docs page above: (1) whether IP addresses are stored or only used briefly to work out approximate location; (2) how long aggregated analytics data is kept; (3) where analytics data is stored and processed. Do not publish a claim on these until checked.]

### How we use it
To run the site: show listings with their approximate areas (to signed-in members, their exact meeting spots) and on the map, show listings near you first (worked out in your browser), manage queues and requests, give the meeting address to the borrower you approve, let members message each other, handle reports and blocks, and keep the site safe. [NEEDS REVIEW: meeting places added for batch G; listings near you added 2026-11-03; messages between any members and blocking added with the messages batch; exact meeting spots for signed-in members added with supabase/31.]

### What we don't do
- We don't sell your data.
- We don't show ads.
- The site takes no payments, so we don't collect card or bank details.

### Sharing
We share data with service providers needed to run the site (such as the database and hosting providers). We may disclose information if required by law. [TO CONFIRM / lawyer: full list of processors.]

**Map tiles (OpenFreeMap) (DRAFT, needs review).** When a map is shown, your browser asks OpenFreeMap, a third-party service, for map tiles, and it can see your IP address. We do not send it your account or listing data. See "Location and maps" above. [NEEDS REVIEW: OpenFreeMap receives visitors' IP addresses, not account data, so it is not listed with the processors above.]

**Address lookup (OpenStreetMap's Nominatim, with LocationIQ as a backup) (DRAFT, needs review).** To find places and addresses on the listing form, your browser contacts Nominatim, the address search run by the OpenStreetMap Foundation (UK), directly. It does this only when you press Search, when you tap "Use this spot", and once when you go on from the meeting place (Next or Done on that step, or Publish or Save) to look up the area's name; never while you type, when the map moves or when a page loads. Nominatim receives: what you type in the search box; when you tap "Use this spot", the spot under the pin rounded to about 110 m or less (street level, so you add the house number yourself; nothing is sent if the map is still on the search result); and the centre of the approximate area, to look up its name. Because your browser makes these requests, the OpenStreetMap Foundation and its content delivery network (Fastly) can see your IP address, your browser and device type, your browser's language setting, and that the request comes from our site. The OpenStreetMap Foundation's privacy policy applies to that data (https://osmfoundation.org/wiki/Privacy_Policy); it says the Foundation may analyse search queries to improve OpenStreetMap, for example to find missing addresses. We don't receive or control its logs. [NEEDS REVIEW: browser-side Nominatim decided by the owner on 2026-11-03; facts from the OSMF privacy policy (last edited 2026-01-25: records include IP address, browser and device type and referring page; data stored in the United Kingdom and the Netherlands; no retention period stated for Nominatim) and the Nominatim usage policy (https://operations.osmfoundation.org/policies/nominatim/). The ~110 m rounding and the triggers were checked in the code and on the G build by 4号 on 2026-11-03.] [TO CONFIRM: Fastly's role and log retention; whether OSMF counts a rounded point as personal data under its usage policy. NEEDS REVIEW.]

If Nominatim is unavailable, switched off, or finds no name for your area, the lookups go through our server to LocationIQ, run by Unwired Labs (India) Pvt Ltd. Then our server sends the request, so LocationIQ sees our server, not your IP address, and we don't send it your name or account details. LocationIQ's privacy policy says it stores IP addresses and statistics about the requests it receives, with no retention period or data location stated. [TO CONFIRM against LocationIQ's privacy policy (https://locationiq.com/privacy, "Last updated May 22, 2020", checked 2026-11-02: "We also collect and store IP addresses to check for abuse", plus API usage stats such as request quantities and timestamps): how long it keeps these and where they are processed. NEEDS REVIEW.] These are the only two address services we use. We may store the addresses and area names they return, as long as we credit OpenStreetMap. [NEEDS REVIEW: OSMF Geocoding Guideline (endorsed 2017-08-24: results "may be stored (either permanently or temporarily)", with credit to OpenStreetMap) and https://locationiq.com/tos ("You can store response data forever"); the underlying data is OpenStreetMap, ODbL 1.0.] Our server keeps the area names it looks up in memory for up to 24 hours, one per public area, with no user data. Your browser keeps search results only in the memory of the open tab (see "Analytics and cookies" for the two entries it stores). [NEEDS REVIEW: from the code, confirmed by the coordinator on 2026-11-03: in-memory cache per public cell, up to 5000 entries per server instance.]

**Email delivery (Resend) (DRAFT, needs review).** We use Resend to send emails for your account: verifying your email, resetting your password, and security notices. These emails come from no-reply@project-arcade.ricebarrel.com. To send them, Resend receives your email address and the content of the message. We use Resend only to send emails that relate to your account, and it receives your email address only for that purpose. We do not send marketing emails. Resend's privacy policy says it transfers data to the United States and processes it there. [TO CONFIRM from Resend: (1) whether Resend acts as our processor and a data processing agreement is in place; (2) how long Resend keeps sent-email content and logs (its privacy policy gives no period); (3) Resend's sub-processors (it lists them at resend.com/legal/subprocessors). Lawyer to check international transfer wording.]

### Keeping and deleting data
_Feedback:_ if you delete your account, your feedback is kept but no longer linked to you. [TO CONFIRM: matches `user_id ON DELETE SET NULL` in supabase/08-feedback.sql; retention period and whether a reply contact is also removed.]

You can delete your account yourself in your account settings. When you do, your profile, your items and their photos, your place in queues, your blocks and other members' blocks of you, and how far you have read in each conversation are deleted. Your pending and approved requests are closed, and the text of messages you sent is replaced with "[message removed]" in every conversation, except the copy kept with a report about one of your messages. Borrowing records (item name, dates, damage price, damage notes and status), the loan cards in your conversations (they show "Deleted account" instead of your name), messages the other person sent in your conversations, and reports are kept but no longer linked to you. Your conversations stay for the other person. You can't delete your account while one of your items is handed off to someone else. If you borrowed an item and are still holding it more than 30 days after the handoff, you can still delete your account: the borrowing record stays open so the lender can close it, but it no longer shows your name, your request note or your messages. [NEEDS REVIEW: legal claim. Based on supabase/13-loan-integrity.sql (delete_my_account), which has been run.] [TO CONFIRM: how long logs and kept records are retained. Lawyer to check any legal retention needs. Based on supabase/05-messages-and-deletion.sql, which has been run.] [NEEDS REVIEW: blocks, read marks, loan cards and the report copy, based on supabase/26-conversations.sql and 27-loan-cards.sql (applied) and owner decision O4.]

*Messages:* there is no automatic expiry. Messages become "[message removed]" when their sender deletes the account.

*Meeting addresses:* when you change a meeting place (the spot or its address), the old one is overwritten; no earlier versions are kept. The address is kept while a listing is taken down, and deleted when you delete the listing or your account. The borrower's copy is deleted when the item is returned (OK or damaged) or the request is declined or cancelled. The counters that limit address lookups keep your user ID for the day of the lookup and the next day, and are removed the next time the site uses its backup address service after that. [NEEDS REVIEW: based on the cascades and the loan_meeting_places trigger in supabase/23-item-locations.sql (applied), set_item_location (one item_locations row per listing, updated in place), and geocode_usage.] [TO CONFIRM: how long Supabase backups keep deleted data.]

### Your choices
You can edit your profile and listings in the app, including a listing's meeting place (the spot and its address) and whether it shows a wider area to people who see the area instead of the spot, and delete your account at any time. You can block a member from their profile or from your conversation with them, and unblock them in Account settings. You can refuse location access, or turn it off again in your browser or device settings. If the home page has stopped asking and you want it to ask again, tap "Near me" or "Nearest" and allow location, or clear this site's data in your browser. [NEEDS REVIEW: meeting address and location choices added for batch G; asking again added 2026-11-03; blocking added with the messages batch.] For other questions about your data, contact us at [contact email].

### Age
The site is for people 18 or older. We don't knowingly collect data from anyone under 18.

### Changes
We may update this policy and will change the date above when we do.

### Contact
[contact email]

*(Lawyer to-do: applicable privacy laws (e.g. GDPR/UK GDPR/CCPA depending on users), legal basis and rights wording, international transfers, cookie notice, retention periods, processor list.)*

## 16. Messaging, account deletion, email verification, sign-in

No emoji; use Lucide icons.

### 16a. In-app messages

**Page title:** Messages
**Empty state:** No messages yet. When a request is approved, you can chat with the other person here.
**Thread header:** {Name} about {item}
**Input placeholder:** Write a message
**Send button:** Send
**Notice at top of a thread:** Messages stay on the site. Your email address is never shown to the other person. Use messages to agree a time and place for the handoff.
**Safety tip:** Meet somewhere public if you can, and don't share personal details you don't need to.
**Locked thread (before approval):** Messaging opens once the lender approves the request.
**Finished loan banner:** This loan is finished. You can still message each other about a damage claim.
**New message notification:** {Name} sent you a message about {item}.
**Error:** Couldn't send your message. Please try again.
**Report link in thread:** Report this conversation

### 16b. Delete account

**Entry (account settings, danger section):**
- **Heading:** Delete account
- **Text:** Permanently delete your account. This can't be undone.
- **Button:** Delete my account

**Confirmation dialog**
- **Title:** Delete your account?
- **Body:** This will delete your profile and photos. Your items will be removed. Your borrowing records stay on the site but are made anonymous, so they are no longer linked to you.
- **Warning if open loans exist:** You have items on loan or in progress. Please finish or cancel them before deleting your account.
- **Confirm field label:** Type DELETE to confirm
- **Buttons:** Delete my account / Keep my account
- **Success:** Your account has been deleted. Thanks for being part of Lanaut.
- **Error:** Couldn't delete your account. Please try again or contact us at [contact email].

(Confirmed by the owner: items you listed are deleted along with your account. See 17.7 for the current dialog wording.)

### 16c. Verify your email

**Title:** Check your email
**Body:** We sent a verification link to the email address you signed up with. Click it to activate your account. (Superseded by section 17.3: the address is never displayed.)
**Sub-text:** Can't find it? Check your spam folder.
**Buttons:** Resend email
**Resent:** Verification email sent again. It can take a minute to arrive.
**Rate limit:** Please wait a moment before asking for another email.
**Success page title:** Email verified
**Success body:** You're in. Start browsing, or list your first item.
**Success buttons:** Browse the catalogue / List your gear
**Link expired:** That link has expired. Request a new verification email.
**Gate message (if unverified user tries to borrow or list):** Please verify your email first. It only takes a moment.

### 16d. Sign in / Sign up

**Sign in**
- **Title:** Welcome back
- **Fields:** Email / Password
- **Button:** Sign in
- **Links:** Forgot your password? / New here? Create an account
- **Error:** Email or password is incorrect.
- **Unverified error:** Please verify your email first. Resend verification email.

**Sign up**
- **Title:** Join Lanaut
- **Subtitle:** Non-profit, no ads, no site fees.
- **Fields:** Display name / Email / Password / City or area
- **Password hint:** At least 8 characters.
- **18+ checkbox:** I'm 18 or older.
- **Terms line:** I agree to the [Terms of use](/terms) and [Privacy policy](/privacy).
- **Button:** Create account
- **Link:** Already have an account? Sign in
- **Errors:** That email is already registered. / Please enter a valid email. / Password is too short. / You need to be 18 or older to join.

**Forgot password**
- **Title:** Reset your password
- **Body:** Enter your email and we'll send you a link to set a new one.
- **Button:** Send reset link
- **Confirmation:** If an account exists for that email, a reset link is on its way. It comes from no-reply@project-arcade.ricebarrel.com, so check your spam or junk folder too. [NEEDS REVIEW]

## 17. Round 3 UI copy (login, signup, verify, messages, settings, preview)

Rule: the site never displays any user's email address, including the user's own. Copy below refers to "your email" or "the address you signed up with" and never shows the address. This supersedes any copy above that shows {email} (see 16c).

Exception (owner, 2026-11-06, next batch; section 41): on the password step of sign-in and sign-up, the form shows back what the person just typed in its email field on this page ("Signing in as {email}", "Signing up with {email}"). It is read from the field in the browser, never loaded from the server, never put in the URL or in the history state, and never stored. Nowhere else shows an address.

### 17.1 /login

**Next batch (section 41.2):** the form becomes one question per screen at every width: email, then password. The strings below stay; the step headings, the email line and "Change email" are new there.

**Title:** Welcome back
**Subtitle:** Sign in to see your queue and requests.
**Labels:** Email / Password
**Button:** Sign in
**Links:** Forgot your password? / New here? Create an account
**Errors**
- Wrong credentials: That email or password isn't right. Try again.
- Not verified: Please verify your email before signing in. Resend verification email
- Too many attempts: Too many tries. Please wait a few minutes and try again.
- Generic: Something went wrong. Please try again.

### 17.2 /signup

**Next batch (section 41.3):** the form becomes one question per screen at every width, in the owner's order: email, password, display name, city, then the 18+ and terms checks. The strings below stay; the step headings, the email line, "Change email" and the display name hint are new there.

**Title:** Join Lanaut
**Subtitle:** Non-profit, no ads, no site fees.
**Labels:** Display name / City (optional) / Email / Password
**Password hint:** At least 8 characters.
**18+ checkbox:** I'm 18 or older. (reuse section 12)
**Terms line:** I agree to the [Terms of use](/terms) and [Privacy policy](/privacy).
**Button:** Create account
**Link:** Already have an account? Sign in
**Errors**
- Password too short: Your password needs at least 8 characters.
- Invalid email format: Please enter a valid email address.
- 18+ unchecked: You need to be 18 or older to join.
- Generic failure: We couldn't create your account. Please check your details and try again.

**On submit (always the same message, whether or not the email is already registered, so it never reveals who has an account):** Almost there. If this address can be used to sign up, you'll get an email from us shortly. Follow the link inside to finish.

### 17.3 /check-email

**Title:** Check your email
**Body:** We've sent a verification link to the address you signed up with. Click it to activate your account.
**Tip:** Can't find it? Check your spam or junk folder. Our emails come from no-reply@project-arcade.ricebarrel.com. [NEEDS REVIEW]
**Resend form title:** Didn't get it?
**Resend field label:** Email
**Resend helper:** Enter the email you signed up with and we'll send the link again.
**Resend button:** Resend email
**Resend success (same message regardless of whether the address exists):** If that address has an account waiting to be verified, a new link is on its way. It can take a minute.
**Rate limit:** Please wait a moment before asking for another email.

### 17.4 Verification failed (expired or invalid link)

**Title:** That link didn't work
**Body:** The verification link is expired or no longer valid. Request a new one and try again.
**Resend entry:** Enter your email and we'll send a fresh link. (same form as 17.3)
**Button:** Send a new link
**Secondary link:** Back to sign in

### 17.5 Sign out and header

**Header button (signed out):** Sign in
**Sign out button:** Sign out
**Sign out toast:** You're signed out. See you next time.

### 17.6 In-app messages

(One conversation per loan, opens only after the lender approves.)
(Replaced by section 39 when the messages batch ships: one chat per pair of members, with loan cards. The safety lines below move to the start of each chat.)

**/messages title:** Messages
**/messages intro:** One conversation per loan. Use it to agree a time and place for the handoff.
**Empty state:** No conversations yet. Requests you send or get show up here.
(Changed 2026-10-31: a conversation now exists from the moment a request is sent; typing opens only after the lender approves. The earlier empty state, "Once a lender approves a request, you can chat here.", was replaced.)
**Row status, request not answered yet (lender sees):** Waiting for your answer
**Row status, request not answered yet (borrower sees):** Waiting for the lender's answer
**Row line, open loan:** one of the three return time lines in section 30.4 (Return time not agreed yet / Proposed return time: {date} (not agreed yet) / Agreed return time: {date})
**Row line, the other person proposed a time:** Waiting for your answer
**List row:** {Name} about {item}
**Conversation title:** {item} with {Name}
**Input placeholder:** Write a message
**Send button:** Send
**Safety notice (top of thread):** The other person can't see your email address. Keep chat on the site.
**Sensitive info reminder:** Don't share passwords, payment details, or ID numbers in messages.
**Meeting tip:** Meet somewhere public if you can.
**Finished loan banner:** This loan is finished. You can still message each other about a damage claim.
(Owner decision: threads stay open after a loan ends. There is no read-only state for finished loans.)
**Not yet approved (borrower sees):** Messaging opens once the lender approves the request.
**Not yet approved (lender sees, on the request card's page):** Messaging opens once you approve the request.
**Error:** Couldn't send your message. Please try again.

### 17.7 /settings

**Title:** Account settings
(Renamed 2026-11-05, owner request, section 40: was "Settings". The URL stays /settings. The page title, browser tab, back bar, the Me row, the profile header button and the desktop account menu item all use "Account settings"; the key "Settings" is retired.)

**Profile section**
- **Heading:** Profile
- **Labels:** Display name / City / Bio
- **Bio placeholder:** A line or two about you and the gear you like. Don't include contact details.
- **Button:** Save changes
- **Success:** Profile saved.
- **Error:** Couldn't save your changes. Please try again.

**Delete account section**
- **Heading:** Delete account
- **Text:** Permanently delete your account. This can't be undone. You'll see exactly what is deleted and what is kept before you confirm.
- **Button:** Delete my account

**Confirmation dialog**
- **Title:** Delete your account?
- **Body:** This can't be undone.
- **Deleted heading:** What will be deleted
- **Deleted list:**
  - Your profile
  - All your items and their photos
  - Your place in any queues
  - Your pending and approved requests (they'll be closed automatically)
  - The text of messages you sent (replaced with "[message removed]")
  - The notes you wrote when requesting items
- **Kept heading:** What will be kept (no longer linked to you)
- **Kept list:**
  - Borrowing records: item name, dates, damage price, damage notes and status. If you still hold a borrowed item, the record stays open so the lender can close it, without your name.
  - Messages the other person sent in your conversations
  - Reports
  (The messages batch changes both lists: section 39.16, items 2 to 6.)
- **Open loans warning (blocks deletion), single string, use this if the code cannot tell lenders from borrowers:** A loan is still in progress. Lenders can delete their account once their items are back. Borrowers can delete theirs 30 days after the handoff.
- **Open loans warning, two variants, use these if the code can tell them apart:**
  - Lender: You have items that are currently handed off. Finish those loans before deleting your account.  (the existing string, unchanged)
  - Borrower, within 30 days of the handoff: You are borrowing an item that was handed off less than 30 days ago. Return it, or try again once 30 days have passed since the handoff.
- **Confirm prompt:** Type DELETE to confirm.
- **Input placeholder:** DELETE
- **Buttons:** Delete my account / Cancel
- **Mismatch hint:** Type DELETE exactly as shown to continue.
- **Success:** Your account has been deleted. Thanks for being part of Lanaut.
- **Error:** Couldn't delete your account. Please try again.

### 17.8 Preview mode

**Notice shown after any submit while real writes are off:** Preview only: nothing was sent or saved yet.
**Banner (optional, top of page):** Preview mode. You can look around, but nothing is saved yet.

### 17.9 Review of builder-written strings

Kept as written unless noted. Recommended wording is in bold.

**Messages**
- "Write a message before sending." : fine. Alternative: **Write a message first.**
- "Messages can be up to 2,000 characters." : fine. Show the live count near the limit, e.g. **{n} / 2,000**.
- "No messages yet." : fine. Add: **Say hello and agree a time and place.**
- "This request is closed, so messaging is off." : change to **This request is closed, so you can't send new messages.** (shown for declined or cancelled requests only)
- "The other person deleted their account, so new messages can't be sent." : fine. Optional shorter: **The other person's account was deleted, so you can't send new messages.**
- Messages from a deleted account show as: **[message removed]**
- Sample conversation banner: **Sample conversation. Nothing here is real or saved.**

**Forgot password**
- "That link has expired. Request a new one below." : fine, keep.
- "Your password has been updated." : keep as is. (Earlier suggestion "You can sign in now" withdrawn: the reset flow leaves the user signed in on /profile. Optional: **Your password has been updated. You're signed in.**)
- Sender label for messages from a deleted account: **Deleted account**

**Page-level error**
- Title: **Something went wrong**
- Body: **We couldn't load this page right now. Please try again in a moment.** (keep as written)
- Button: **Try again** ; link: **Back to home**

### 17.10 Remaining builder strings (settings and messages)

Reviewed against components/messages and components/settings. All match the tone; these are now official copy.

**Profile validation:** Please enter a display name. / Display name can be at most 60 characters. / City can be at most 80 characters. / Bio can be at most 500 characters.
**Buttons while working:** Deleting... (use three plain dots, no special ellipsis character if the codebase avoids it)
**Message labels:** You / Deleted account
**Loan status badge for a damaged return:** **Damaged or lost** (approved by owner, matches section 13).

**Resolved (owner decision):** messaging stays open after a loan is returned or damaged, using the finished loan banner from 17.6. The SQL policy already allows this; the UI and copy now match it.

## 18. Mobile: post-signup onboarding and bottom bar

No emoji. Illustrations follow the style in section 14.

### 18.1 Onboarding (4 screens, skippable)

**Skip link (top right on every screen):** Skip
**Progress:** 1 of 4 (dots are fine, no text needed)
**Last screen finish button replaces Next:** Start browsing

**Screen 1: Welcome**
- **Title:** Welcome to Lanaut
- **Text:** A non-profit library for gear, run by neighbours. The site itself charges nothing. It's in alpha, so things may change.
- **Button:** Next
- **Illustration:** The homepage hero (the lending counter), reused as is. (Updated 2026-12-25 to match components/mobile/onboarding.tsx.)

**Screen 2: Borrow and return**
- **Title:** Queue up, borrow, return
- **Text:** Add what you want to your queue. When it's your turn you have 48 hours to respond, then pick it up and bring it back.
- **Button:** Next
- **Illustration:** Three little figures in line for one item on a pedestal, with a round clock badge showing 48 above the first in line. (Updated 2026-12-25 to match components/illustrations/onboarding.tsx.)

**Screen 3: Damage price**
- **Title:** What's a damage price?
- **Text:** It's what you'd owe the lender if an item comes back damaged or lost. You settle it directly with them; the site never takes money.
- **Button:** Next
- **Illustration:** A taped box with a crack down its front and a price tag on a string, with no coins or card shown. (Updated 2026-12-25 to match components/illustrations/onboarding.tsx.)

**Screen 4: Safety and 18+**
- **Title:** Stay safe
- **Text:** You must be 18 or older. Chat through site messages only; your email is never shown to anyone.
- **Button:** Start browsing
- **Illustration:** A speech bubble with a shield and a check mark on it, next to an envelope with a lock and a cross over it.

### 18.2 Mobile bottom bar

Labels, in order: **Home** / **Lending** / **Messages** / **Me**
(Navigation change of 2026-10-31, user decision. Lucide icons (components/mobile/bottom-nav.tsx): House, Handshake, MessagesSquare, UserRound. All four tabs look the same: Lending is no longer highlighted in red. Messages sits next to Me. All four labels already exist in the code ("Home", "Lending", "Messages", "Me"); no new strings.)
(Browse and Queue are no longer tabs. There is no separate Browse page any more (2026-11-01): results from the search field and the chips replace the item rows on the home page itself, and the rows come back when the filters are cleared. /browse redirects to the home page (section 31). Queue opens from the round button at the top right of the home top bar, labelled "My queue" (section 31.1). Earlier bar, now gone: Home / Browse / Lending / Queue / Me.)
Signed out, tapping Lending, Messages or Me goes to sign-in and comes back afterwards (?next=), as before. An item page (/item/{id}) belongs to the Home tab.
**Next batch (section 41.4):** three tabs, **Home** / **Lending** / **Messages**. Me leaves the bottom bar and becomes a round button at the end of the phone top bar (accessible name "Me", existing). Signed out, tapping Lending or Messages, or the Me button, goes to sign-in and comes back afterwards, as before. No new strings.

### 18.3 "Me" page entries

The Me page exists only when signed in (signed out, the Me tab goes to sign-in; from the next batch, the Me button in the top bar, section 41.4, which also gives the Me page a back bar and no bottom bar). From the top: profile card, stats, a notice when requests are waiting (section 30.6), then the Lending link (title: Lending, subline: Your listings, and what you have lent out; section 30.1). (The Appearance block left the Me page on 2026-11-01 for its own page, section 35. Since 2026-11-05 that page opens from its own row here, below.)

Phone rows, in this order (changed 2026-11-05, owner request, section 40):
- **My queue** (subline: Your place in any queues)  (both existing; the queue button otherwise lives only on the home top bar)
- **Account settings** (subline: Profile and account)  (title renamed from "Settings" on 2026-11-05; subline existing and kept: the page still holds the profile, This device, Blocked members and Delete account)
- **Appearance** (subline: the current choice, "System", "Light" or "Dark"; it opens the Appearance page, section 35)  (all existing, the same row that was on the Settings page until 2026-11-05; Lucide SunMoon icon, decorative)
- **Language** (subline: the current language in its own name, e.g. "English", "Français"; it opens the Language page, section 32)  (label existing; the subline is the language's own name from the code, not a translated string)
- **Send feedback** (subline: Found a bug or have an idea?)  (existing, section 19)
- **Sign out**  (existing)
(Removed 2026-10-31: the row "Messages" / "Chat with lenders and borrowers", because Messages is now a bottom-bar tab. The key "Chat with lenders and borrowers" is gone from the code; so is the old tab label "Queue" (the item page's "Queue" heading uses its own key). Signed-out visitors reach the Language page from the footer, or directly at /{locale}/language, which is public.)

### 18.4 Account settings: This device

**Section title:** This device
**Toggle label:** Vibrate on tap
**Description:** A short buzz when you tap buttons. Saved on this device only.
**Unsupported browser message:** This browser can't vibrate. Some devices, including iPhones and iPads, don't support it.
(The first three are kept as the builder wrote them. Only the unsupported message changed, to avoid a flat claim about iPhones and iPads that may stop being true.)

## 19. Send feedback (bugs and ideas)

Separate from Report. Report is only for abuse of items and users (section 9). Send feedback is for bugs, ideas and anything else about the site itself.

**Entry label (footer, Me page, menu):** Send feedback
**Entry subline (Me page):** Found a bug or have an idea?

**Dialog title:** Send feedback
**Intro:** Lanaut is in alpha, so your notes really help. Tell us what's broken, confusing, or missing.

**Type (select one):** Bug / Idea / Other
**Message label:** What's on your mind?
**Message placeholder (Bug):** What happened, and what did you expect? Which page were you on?
**Message placeholder (Idea):** What would make this better?
**Message placeholder (Other):** Tell us anything.
**Reply field label (optional):** How can we reply? (optional)
**Reply field helper:** Only fill this in if you'd like an answer. We won't use it for anything else. Don't include passwords or payment details.
**Note:** Your account email is never shown here. If you want a reply by email, type the address you'd like us to use.

**Buttons:** Send feedback / Cancel
**Success:** Thanks! Your feedback was sent.
**Errors**
- Empty message: Please write a message first.
- Too long: Your message is too long. Please shorten it. [limit TBD by the builder]
- Send failure: Couldn't send your feedback. Please try again.
- Too many sends: You've sent feedback too many times. Please wait a few minutes and try again.

**Where it appears:** also add a line in the Report dialog fine print (section 9): Found a bug or have an idea instead? Use Send feedback.

**Privacy note (add to section 15 once feedback storage is confirmed):** Feedback you send is stored with your account and any reply contact you enter. [TO CONFIRM by the builder and owner: what is stored and for how long.]

## 20. Discord

Voice: same as the site. Non-profit, friendly, direct. No emoji. Anything legal-sounding is marked **needs review**. Placeholders: [invite link], [site link], [date]. Contact email for Discord only: colinwilsonfan@gmail.com (the owner's personal address, an owner decision for the Discord rules only). The site's terms and privacy pages and the site's error texts use the placeholder [contact email], which is NOT filled yet: a dedicated project address will be created first and the personal address must not go on public site pages.

Fee rule used throughout: the site charges nothing and takes no payments. Lenders may choose to charge a small fee; people settle it directly, outside the site. This is never a promise or a service of Lanaut.

### 20.1 Server description and welcome

**Server description (short):** The community for Lanaut, a free-to-use, non-profit library for lending and borrowing gear. Questions, ideas, and help welcome.
**Server description (one line, for listings):** Chat, help and news for Lanaut, a non-profit community gear library. Alpha.

**Welcome message (posted in #welcome, or sent on join):**
Welcome to the Lanaut Discord.

Lanaut is a non-profit community library for gear. You browse, queue up, borrow from people nearby, return it, and pass it on. It's in alpha, so things will change.

This server is for people 18 and older, like the site. By staying, you confirm you're 18 or older.

Start here:
1. Read the rules in #rules.
2. Say hello in #introductions.
3. Questions about how the site works? Ask in #help. Need a moderator? Open a private thread in #contact-mods.

The lending itself happens on the site, not here: [site link]

### 20.2 Rules announcement (published wording)

> Rule content is owned by 8号 (project-arcade-0e) and is confirmed in docs/discord/02-rules.md. Wording only is mine. **Needs review** before posting; not legal text.

**Title:** Server rules

**Intro:** This is a small, friendly, volunteer-run community. These rules keep it that way. If you're not sure about something, ask a moderator.

1. **Be kind.** No harassment, hate, threats, sexual content or personal attacks.
2. **This server is 18+.** You must be 18 or older to be here, the same as on the site. If we learn someone is under 18, we'll remove them.
3. **Loans happen on the site, not here.** Please don't arrange loans, handoffs, returns, damage prices or queue spots in Discord. That includes "Who has X I can borrow?" and "I'm lending X, DM me" posts. Don't link to individual listings (not allowed in v1). Linking the site's home page is fine.
4. **No money in Discord.** Don't ask for or send payments, deposits, tips or payment links. Fee and damage-price disputes don't belong here: they are settled directly between the two people. No public naming and shaming over a dispute, and no chasing debts.
5. **Don't pull people into private chats.** Don't message members to move a loan, a payment or a conversation away from the site or out of public view.
6. **Protect privacy.** Don't share other people's personal details, and don't post your own address, phone number or ID.
7. **No high-risk gear.** For now the site doesn't allow power tools, vehicles (including e-bikes and e-scooters), climbing gear or medical equipment, so please don't offer, ask for or arrange them here either. And please don't give safety advice on this gear.
8. **No scams or impersonation.** Staff will never ask for your password or payment. Report anything suspicious.
9. **No ads or self-promotion.** No referral links, no spam, no repeated messages.
10. **No fundraising and no paid perks.** We don't take donations in this server, including for Lanaut itself. No donation drives, no paid roles, and no selling anything here.
11. **Keep it relevant.** Talk about Lanaut, lending, borrowing and gear, and use the right channel. Keep off-topic chat to #off-topic. Please post in English for now, so our small team of volunteers can follow along. Thank you!
12. **Follow moderators.** If a moderator asks you to stop, please stop. Disagree? Message a moderator or open a private thread in #contact-mods, not the whole channel.

**Reporting.** See something that breaks these rules? Open a private thread in #contact-mods, or message a moderator. A moderator will look at it. We may not be able to share what we decide.
- Problem with a listing or a person on the site: use Report on the site.
- Bugs and ideas: use Send feedback on the site: [site link]
- In danger: contact your local emergency services.

**What happens if rules are broken.** Usually a reminder or warning first, then a timeout, then a ban. Serious cases (threats, hate, scams, doxxing, sexual content, spam accounts, or anything that puts a minor at risk) can go straight to a ban. If we learn someone is under 18, we remove them from the server. That's not a ban, and they're welcome back at 18. We usually tell banned members why. Moderators are volunteers and make their best call.

**Appeals.** If you think a ban was a mistake, email colinwilsonfan@gmail.com within 30 days of the ban. A different moderator or the owner will review it. One appeal per ban. *(Needs review: appeal window and process.)*

*(Staff convention, not a member rule: no emoji in names, tags or staff posts. The owner may override this; open question.)*

### 20.3 New member guide

**Title:** How Lanaut works

**Borrowing**
1. Browse the catalogue on the site: [site link]
2. Add what you want to your queue. When it's your turn you have 48 hours to respond.
3. The lender approves your request. Agree a time and place using the site's messages.
4. Pick it up, use it, and return it in the condition you got it. The lender marks it returned OK, or damaged or lost.

**Lending**
1. Create an account on the site (18 or older, verify your email).
2. List your item with photos, condition, pickup area and a damage price.
3. Approve requests you're comfortable with.
4. When it comes back, mark it returned OK or damaged or lost.

**Good to know**
- This Discord is 18+, the same as the site. You must be 18 or older to be here.
- Borrowing and returning happen on the site, not in Discord.
- Please don't ask for or send money in Discord, and don't transfer money to anyone here. The site charges nothing and takes no payments. Some lenders may ask for a small fee for their item. Any fee is agreed and paid directly between the two people, not through the site. It's their arrangement, not a service of Lanaut.
- Damage price: what a borrower owes the lender if an item comes back damaged or lost. It's settled directly between the two of them. The site doesn't collect or enforce it.
- The site never shows anyone's email address. Please don't share yours in public channels.
- Don't want DMs from members? Turn off direct messages for this server in its privacy settings.
- Found a bug or have an idea? Use Send feedback on the site.

### 20.4 Announcement templates

**Weekly update**
**Title:** Lanaut weekly update ([date])
**When to post:** weekly, at [day and time] Eastern Time (ET), with UTC added. Example: "Posted Fridays at 12:00 ET (16:00 or 17:00 UTC depending on daylight saving time)."
- **What's new:** [one to three lines]
- **Fixed:** [one to three lines]
- **Coming next:** [one to three lines]
- **Help wanted:** [optional: volunteers, testing, feedback]
- **Reminder:** Lanaut is in alpha. Features and data may change. Send feedback on the site.

**Maintenance notice**
**Title:** Planned maintenance: [date and time with time zone]
We'll be doing maintenance on Lanaut on [date] from [start] to [end] ([time zone]). The site may be unavailable or slow during this time. Nothing you need to do. We'll post here when it's finished. Thanks for your patience.

**Maintenance finished**
Maintenance is finished and Lanaut is back. If something still looks wrong, tell us with Send feedback on the site.

**New feature**
**Title:** New on Lanaut: [feature name]
- **What it does:** [one or two lines]
- **How to use it:** [one or two lines, with link]
- **Good to know:** [limits, alpha caveat]
- **Tell us what you think:** Send feedback on the site.

### 20.5 Volunteer recruitment post

**Title:** Help run Lanaut

Lanaut is a non-profit community gear library, and it's run by volunteers. We're looking for a few people to join us.

**Roles**
- **Moderators:** keep Discord friendly, welcome new members and handle reports.
- **Content:** post announcements and weekly updates, keep the welcome and guides current, and point out confusing wording on the site.
- **Technical support:** answer questions about using the site in #help and collect bug reports. You won't have access to anyone's account.

**Good to know**
- All roles are voluntary and unpaid. There is no payment, and the project makes no profit.
- Time is flexible. A few hours a week is plenty.
- You must be 18 or older.
- We're not looking for translators right now. We'll post if that changes.

**Interested?** Tell us a little about yourself and which role you'd like by opening a private thread in #volunteer-apply. A moderator will reply.

*(Needs review: if volunteers get access to user data or reports, the project needs a volunteer agreement and confidentiality terms. Don't invent them here.)*

### 20.6 Moderator reply templates

Replace [ ] before sending. Keep replies short and calm.

**Rule warning**
Hi [name], a quick heads-up. Your message in [channel] breaks our rule about [rule]. Please [what to do]. This is a warning and no further action is taken for now. If it happens again, we may time you out, or ban you for repeated or serious breaches. Questions? Reply here. Thanks for understanding. [mod name]

**Report received**
Hi [name], thanks for reporting this. We've received it and a moderator will take a look. We might not be able to share what we decide, but we take every report seriously. If it's an emergency, please contact your local emergency services. [mod name]

**Ban notice** (needs review before use, including the appeal window)
Hi [name], your access to the Lanaut Discord has been ended because of [rule or reason]. This decision is about the Discord server only. Your site account is handled separately. If you think this was a mistake, you can email colinwilsonfan@gmail.com within 30 days of the ban, and a different moderator or the owner will review it. [mod name]

**Scam warning (public post)**
Heads-up, everyone: someone is [short description, e.g. sending private messages asking for payment]. Lanaut staff will never ask for your password, payment or personal details. The site takes no payments. If you receive a message like this, don't reply or click links. Report it to a moderator.

**Scam warning (private message)**
Hi [name], the message you received from [user] looks like a scam. Please don't send money or share personal details. The Lanaut site takes no payments, and staff never ask for passwords or payment. You can block them. A moderator is looking into it.

**Under-18 removal note** (needs review)
Hi [name], this server is for people 18 and older, like the site, so we've removed you from it. This isn't a ban, and you're welcome back once you turn 18. Thanks for understanding. [mod name]

**Timeout notice**
Hi [name], you've been timed out for [1 day / 1 week] because of [rule or reason]. You can still read the server, but you can't post until it ends. If you think this was a mistake, reply here or open a private thread in #contact-mods. [mod name]

**Appeal decision reply** (needs review, including who decides)
- **Unban:** Hi [name], we've reviewed your appeal and your access to the server is restored. Please take another look at the rules. Welcome back. [mod name]
- **Shortened:** Hi [name], we've reviewed your appeal. We've shortened the restriction, and it will end on [date]. Please take another look at the rules. [mod name]
- **Upheld:** Hi [name], we've reviewed your appeal and the decision stands. There is one appeal per ban, so this one is final. Thanks for taking the time to ask. [mod name]

**Public reminder**
A reminder: loans, money and disputes belong on the site, not here. Please take them there, and use #contact-mods if you need a moderator.

**Care line for self-harm messages** (needs review; no hotline numbers on purpose)
Hi [name], we're sorry you're going through this, and we're glad you said something. We're a volunteer group and can't give the help you may need. Please contact your local emergency services or a local crisis service right now. If you can, reach out to someone you trust too. [mod name]

### 20.7 Reminder: how to talk about money

- The site charges no fees and takes no payments.
- Lenders may choose to charge a small fee. The two people settle it directly, outside the site.
- Never write this as a Lanaut guarantee, service, or protection. We don't collect, hold, arrange, verify or enforce any payment, including damage price.
- Don't ask for payments, deposits or tips in Discord, and don't send payment links.
- In every template, "no fees" means the site itself charges no fees.

## 21. Translated legal pages: unofficial translation notice (needs lawyer review)

> **Needs lawyer review.** Source: docs/i18n-legal-notice.md (7号). The wording below uses "applies". If a lawyer prefers "prevails", change it in all 10 languages. The text of N1 is already used in the page code as one string with a link; do not change its key text without telling 1号 (project-arcade-46).

Shown only on translated /terms and /privacy pages, never on the English pages.

**N1 (banner, above the DRAFT note):** This is an unofficial translation. If it differs from the English version, the English version applies.
**N1 with link (exact dictionary key used by the code):** This is an unofficial translation. If it differs from the <link>English version</link>, the English version applies.
**N2 (link text):** Read the English version
**N3 (short label, e.g. page metadata or language switcher on legal pages):** Unofficial translation

## 22. i18n and system strings (reviewed 2026-10-20)

Review of the builder's provisional strings. Kept unless noted.

**Language** (language switcher label): keep as is.
**This is an unofficial translation. If it differs from the <link>English version</link>, the English version applies.**: keep, as in section 21.
**This page isn't available in your language yet, so it's shown in English.**: keep. Plain and friendly.
**Last updated: {date}**: keep. Format the date in the user's language.
**Countdown units:** {h}h {m}m, and {m}m when under an hour: keep as unit keys. Do not add "left". The time only appears inside two full sentences (section 10): "Respond within {left} to keep your spot." and "Last call: {left} left to respond." Translators should localise the unit letters and keep the time inside those sentences.
**404 page (visible text, replaces the earlier suggestion):** keep the big "404".
- **Title:** Nothing on this shelf
- **Body:** That page or item doesn't exist, or it's been taken down.
- **Primary button:** Back to home  (existing string. Changed 2026-11-01: "Browse the catalogue" was removed here, because both buttons went to the home page once Browse merged into it.)
**404 browser tab title:** Page not found
**404 meta description:** The page or item you were looking for doesn't exist, or it's been taken down.
(The earlier suggestion "Page not found" as the visible title and a new body was withdrawn: the existing visible text is on-brand, accurate for both pages and items, and already built.)
(The generic error page already uses "Something went wrong" with Try again and Back to home, section 17.9.)

## 23. /lending/new: custom photo picker

Replaces the browser's own "Choose files" control with a button in the site's language. Keep the existing label "Photos" and the existing hint "A few clear photos help borrowers say yes. Up to 8." (already in the code, so the upload limit is not repeated here; the hint has no size limit, so none is added).

**Button (no photos chosen):** Choose photos
**Button (photos already chosen):** Change photos
(The browser's file picker replaces the earlier selection each time, so "Change" is accurate; "Add more photos" would not be.)
**Status, none chosen:** No photos chosen yet
**Status, chosen (plural: one / other):**
- one: {count} photo chosen
- other: {count} photos chosen
**Screen reader label for the button, none chosen:** Choose photos for your listing
**Screen reader label for the button, photos chosen:** Change photos for your listing
(The label should start with the visible button text, so it matches what sighted users see.)

**Error lines (confirmed in use by 1号):**
- Too many: You can add up to 8 photos. Please choose fewer.
- Not an image: Please choose image files only.
- None chosen (a photo is now required to publish, user decision 2026-10-24; shown under the Photos field when you press Publish listing with no photo): Please add at least one photo.
(The label "Photos" and the hint "A few clear photos help borrowers say yes. Up to 8." stay as they are: the hint still reads fine and does not need to say "required".)

## 24. Appearance / dark mode

Where it is shown (since 2026-11-01): on its own page, /{locale}/appearance (section 35), and as the theme menu in the footer (section 27). Since 2026-11-05 (section 40) the page opens from the "Appearance" row on the Me page (phones, section 18.3) and from the "Appearance" item in the desktop account menu; the Account settings page no longer has the row. The desktop header has no theme button. Short labels; the three options are a single choice (radio group). The strings below are shared by the page and the footer menu.

**Heading:** Appearance
**Short explanation under the heading:** Choose how the site looks on this device.
(It is saved on this device only, like the vibration setting, so the line says "on this device".)

**Options (visible label and one-line description):**
- System: "System follows your device setting."
- Light: "Light always uses the light theme."
- Dark: "Dark always uses the dark theme."
(Each radio's accessible name is its visible label: exactly "System", "Light", "Dark". The description is attached with aria-describedby. Separate "Use ..." screen reader labels were dropped: "Use your device's theme" did not contain the visible word "System", which fails WCAG 2.5.3 (label in name) for voice control. The selected option is announced by the radio group itself.)

**Group label for screen readers (radio group):** Theme

**Me page row (phones; on the Settings page until 2026-11-05):** Appearance (sub-line: the current choice, i.e. "System", "Light" or "Dark")  (both existing; Lucide SunMoon icon, decorative)
**Desktop account menu item (since 2026-11-05):** Appearance  (existing; it opens the Appearance page)

(Removed 2026-11-01 with the desktop header button: "Change theme", gone from the code and the dictionaries. "Theme: {theme}" was removed at the same time and restored the same day as the footer theme menu's accessible name, section 27.)

## 25. Beta access page

Shown to anyone without the access cookie while the private beta password is on. Short and friendly; no emoji.

**Browser tab title:** Private beta
**Page heading:** Private beta
**Intro:** Lanaut is in private beta. Enter the access password to continue.

**Form**
- Field label: Access password
- Placeholder: Enter the password
- Submit button: Continue
- Submit button while checking: Checking...
- Error (wrong password): That password isn't right. Please try again.
- Error (something failed): Something went wrong. Please try again.
(The wrong-password line is the one in the brief with "Please try again." added. A "too many tries" error was dropped: the code has no rate limit, only a short fixed pause after a wrong password, so that state never happens.)

**Screen reader**
- Password field: the visible label "Access password" is its accessible name (the placeholder is not a label).
- Error: announced when it appears (role="alert"), linked to the field with aria-describedby.
- Submit button: the visible text is its name; no separate label.
- Page: keep "Private beta" as the h1.

**No password line (NOT on the page yet; held by 1号 until the contact is decided):** Don't have the password? Contact us at [contact email] and we'll see what we can do. [TO CONFIRM: contact address, same placeholder as the terms and privacy pages; do not write a real address yet. Also confirm who can grant access.]
(Shorter alternative: Don't have the password? Contact us at [contact email].)

**Note (for the privacy page):** the access cookie is described in section 15, Cookies.

## 26. What's new (public changelog page)

A public page listing what changed on the site, newest first. One sentence per entry, plain words, no internal details. Each string is standalone so it translates on its own. Dates are shown by the code in the visitor's language (ISO dates below are the source). Facts come from the git history and the sections above; checked against the commit contents, not against the live site.

**Page title and h1:** What's new
**Browser tab title:** What's new
**Intro (one line):** Lanaut is a non-profit and still in alpha. Here is what we've changed so far.
**Empty state (no entries):** Nothing to show yet. Check back soon.
**Footer link label:** What's new
**Label for the date next to each release group:** use the visitor's formatted date; no extra word.
**Label for the not-yet-released group:** Coming soon

### Release groups (newest first)

**2026-12-25** (the rename to Lanaut, section 43; approved by the owner 2026-12-25. The date is a placeholder, the same as in content/changelog.ts: if the release comes after that day, 3号 changes it at release, here and there)
- Heading: A new name: Lanaut
- The site is now called Lanaut, with a new logo.
- The web address stays the same, and so do your account, listings, queues and messages.

**2026-12-25** (map batch phase 2, sections 42.5 and 42.6; approved by the owner 2026-12-24; also the notice to existing lenders. The date is a placeholder, like the privacy page's `updated`: 3号 sets the real ship date at release, here and in content/changelog.ts)
- Heading: Exact meeting spots
- Signed in, you now see each item's exact meeting spot on the map and on its page. Visitors who aren't signed in still see only a rough area.
- Lending something? Signed-in members now see the exact meeting spot of your listings, including the ones you listed before. Members you've blocked, or who blocked you, see only the rough area.
- If you'd rather not show your door, edit the listing and move its meeting spot to a public place, like a library or a park entrance.
(These three bullets were approved on 2026-12-21 in the group "Exact meeting spots, and a bigger map"; the heading "Exact meeting spots" on 2026-12-24, when the owner split the batch in two releases. The other bullets of that group shipped with phase 1, in the group below.)

**2026-12-25** (map batch phase 1, section 42; approved by the owner 2026-12-24; shipped on 2026-12-25 in commit 8f07d05, with the same date in content/changelog.ts)
- Heading: A bigger map
- The map now fills the screen. On a computer, the list beside it shows the items in view as you move the map.
- The map's colours now follow the site's, and more streets and paths show when you zoom in.
- Switching between List and Map now slides, and the map keeps its place when you switch back.
(The first two bullets were approved on 2026-12-21 in the group "Exact meeting spots, and a bigger map", which the owner split on 2026-12-24 when the batch was split in two releases. Phase 2's group, "Exact meeting spots", is the group above; it is also the notice to existing lenders.)

**2026-11-12** (the next batch, section 41; written 2026-11-06 with date null, shown as "Coming soon"; given its ship date on 2026-12-21: 3号 found the production deployment of commit 3a2ea1d on 2026-11-12 and confirms it with the Vercel CLI before the map batch release)
- Heading: Sign in step by step, and a new Me button
- Signing in and signing up now ask one thing per screen. Tap Back or swipe back to change an answer.
- On a phone, Me is now a round button in the top bar, and the bottom bar has three tabs.
- Switching tabs on a phone now fades from one page to the next.
- While you're signed in, item pages and your Me, Lending and Queue pages show what you saw last time, dimmed, while they load. That copy stays on your device and is cleared when you sign out.
(No bullet promises speed. "Top bar", not "top right", so it holds in Arabic too. "Signing in and signing up" covers every screen size: the steps are not phone-only. The last bullet says "while you're signed in" because nothing is kept while signed out, section 41.5.)

**2026-11-06, first group** (the messages release, sections 39 and 40; written 2026-11-06 with date null, shown as "Coming soon", and given the ship date on release day, 2026-11-06 in UTC as content/changelog.ts uses)
- Heading: Chat with any member
- You can now message any member from their profile. The two of you share one chat for everything.
- Requests, approvals, handoffs and returns now show up in that chat as cards you answer with a tap.
- You can block a member from their profile or your chat, and report a message.
- A badge on Messages shows how many chats need your attention.

**2026-11-06, second group** (ships with the group above; same date)
- Heading: A cleaner look, and settings in new places
- The site has a cleaner look, with fewer borders and boxes.
- Settings is now called Account settings. Appearance moved to the Me page, or the menu under your name on a computer.
- The Language page shows each language in its own name and in yours, and asks before it switches.
- On a phone, Back now takes you to where you were on the page.
(No bullet promises that anyone will answer, hand over or return on time, or that the site holds money. "Settings" in the sixth bullet is the old name on purpose. "On a phone": the scroll memory is phone-only; wider screens use the browser's own restore. Translated in all 11 languages on 2026-11-06, machine-assisted.)

**2026-11-04, first group:** Meeting places, a map and items near you (the release entry, worded in section 37.7).

**2026-11-04, second group** (ships with the group above; was the placeholder date 2026-10-31. Owner decision 2026-11-03: every group that never shipped takes the release date, 2026-11-04 in UTC as content/changelog.ts uses.)
- Heading: A new Lending page and return times
- There is a new Lending page. It shows what is ready to hand over, what is out on loan, and your listings.
- You can now edit a listing after you publish it, including its photos.
- Every loan now has a return time. The lender proposes it when approving, and the borrower accepts it or suggests another. Either of you can propose a new time later.
- Requests now open as a conversation, and you answer them there. Typing opens once the lender approves.
(Source of truth: content/changelog.ts, copied word for word on 2026-10-31; the third bullet was rewritten the same day when the return-time design changed. No bullet promises that anyone will answer or return on time. The "Coming soon" label is still unused.)

**2026-11-04, third group** (was 2026-10-24; it never shipped, so it takes the release date too, owner decision 2026-11-03)
- Heading: Now in alpha: lend and borrow for real
- The site is now in alpha: listing, requests, queues, messages, returns and reports now really work. Expect a few rough edges.
- List your gear with photos. Location details are removed from photos before they are uploaded.
- Lenders can now approve, decline and hand items over, and take down, relist or delete their listings.
- Browse has a map that shows how many items each city has, and when you list gear you pick your city from a list.
- The language switcher now opens a menu that works the same on every device.
(Source of truth for these five bullets and the heading: content/changelog.ts, written by 1号 on 2026-10-24; copied here word for word. The third bullet was split into two sentences on 2026-10-24, then replaced on 2026-10-31 with "Lenders can now approve, decline and hand items over, and take down, relist or delete their listings." This group had never been published (it ships in the same release as the 2026-10-31 group), so it was corrected before release rather than kept as history.)

**2026-10-23**
- Heading: Private beta access
- During the private beta, visitors enter an access password before they can see the site.
- You only need to enter it once on each device for a while.
(This group was "Coming soon" until the password page shipped on 2026-10-23. "For a while" is deliberate: the cookie lasts 30 days, but the exact length is not a promise to users. The "Coming soon" label is no longer used by any group; keep the string, because the page can show it again for a future unreleased group.)

**2026-10-22**
- Heading: Dark mode and Japanese
- Choose a System, Light or Dark theme with the theme button or in your settings.
- The site is now also in Japanese, so it comes in 12 languages.
- The site stays out of search engines while we are in alpha.
- The check-your-email page now tells you which address our emails come from.
- When you delete your account, typing DELETE now also works with full-width letters.

**2026-10-20 (second release)**
- Heading: More languages and legal pages
- The site now comes in 11 languages, with a language switcher.
- The terms and privacy pages are now available in every language, as unofficial translations of the English text.
- Choosing photos for a listing now uses a button in your own language.
- We now count visits in a basic, anonymous way, with no advertising cookies.

**2026-10-20 (first release)**
- Heading: Made for phones
- A bottom bar and a back bar make the site easier to use on a phone.
- You can add the site to your home screen like an app.
- New icons and a new browser tab icon.
- A Send feedback link lets you report a bug or share an idea.
- Short welcome screens explain how the site works the first time you sign in.
- You can turn tap vibration on or off in your settings.

**2026-10-19 (second release)**
- Heading: A new name
- The site got a new name and a pre-alpha tag.
- Messages between a borrower and a lender can now be sent.
- Passwords now need at least 8 characters.
- Redrawn home page and browse illustrations.

**2026-10-19 (first release)**
- Heading: The first version
- Browse gear that people in your community are willing to lend.
- List your own gear for free or for a small fee, with a damage price.
- Join a queue for an item you would like to borrow.
- Lenders approve requests, and each loan has its own conversation.
- Profiles show a display name and city.
- You can report an item or a person.

(Rules for same-day releases: the code should show only the date. The "(first release)" and "(second release)" tags above are for the coordinator and are not part of the copy. Show the heading under the date, so same-day groups stay in the right order: newest first.)

## 27. Footer theme menu (replaces the desktop header theme panel)

The desktop header theme button and its panel were removed on 2026-11-01. The theme is now chosen on the Appearance page (section 35) or from the footer. No new strings: everything below exists in section 24.

**Footer theme menu (a dropdown, like the footer language menu)**
- The button shows an icon (sun / moon / monitor, decorative), the current choice ("System", "Light" or "Dark") and a chevron.
- Its accessible name: Theme: {theme}  ({theme} = System / Light / Dark, the same words as the options in section 24; e.g. "Theme: Light"). The visible text is the current choice, and the name contains it (WCAG 2.5.3). This string was removed with the header button and restored on 2026-11-01 for the footer menu; the earlier translations were restored as they were.
- Menu heading: Theme
- Choices: System / Light / Dark, each with its one-line description from section 24. The selected one is shown by a check mark (decorative) and announced by the radio role.
(The old footer button that cycled through the three themes is gone.)

**Footer entries (look only, no copy change):** Terms, Sign up, What's new, Send feedback, the language menu and the theme menu are all plain buttons without underline, with 44px touch targets.

## 28. Browse map (phase 1)

> Batch G (2026-11-02): the city picker, its fallback, "Items by area", the city count lines and the GeoNames credit are retired, and the map strings change. See section 37; the map control labels and the OpenFreeMap credit below stay.

Source: docs/map-plan.md, approved for phase 1 by the user. This section covers the nine required statements in that plan's section 11, plus the picker and states around them. Short standalone strings; no emoji. Anything legal-sounding is marked **needs review**. The map shows cities only (circles with item counts), never an address or a pin per item.

Update 2026-11-01: Browse merged into the home page, so the List / Map switch and the map are on the home page now.

Status: copy only. Nothing here is live. Do not merge 28.2 into section 15 (the privacy page) until the map ships, because the privacy page must only describe what the site really does.

### 28.1 Interface strings

**List / Map switch**
- Accessible name for the switch (tab list): Browse view
- Tab 1: List
- Tab 2: Map
(The List tab stays the default view and is the text alternative for the map.)
(Since 2026-11-01 the switch is always at the top of the home page, both with the item rows and with results. Each tab has a decorative Lucide icon (List, Map; aria-hidden). One exception: until supabase/22 is applied, there is no switch under Free or Ready to borrow. The choice is kept in the address (?view=map), but switching does not add a step to the browser history.)

**Map**
- Map region accessible name (aria-label): Map of cities with available items
- Helper line under the map: The map shows cities, not addresses. Each circle counts the items shared in that city.
- Pointer to the text version: Use the List tab for a text version.
- Loading: Loading map...
- Error (WebGL, script or tiles fail; keep the list visible below): The map could not load. Use the list instead.
- Empty (no city has items yet): No items on the map yet.
- Empty for one area (list view, after filtering by a city): No items in this area yet.
(The two empty lines differ on purpose: the first is the whole map, the second is one city.)

**"Items by area" list (real links, under the map, also shown when the map fails)**
- Heading: Items by area
- Link text for each city (plural: one / other):
  - one: {area}: {count} item
  - other: {area}: {count} items
- {area} is the city name as stored; do not translate it. Each link goes to the item list filtered to that city.
- Link accessible name: the visible text, no extra label.

**Count line above the list when a city is chosen (read out when it changes)**
- When all of the city's items are shown: the same "{area}: {count} item / items" line as above.
- When the city has more items than the list shows (new 2026-11-01; plural follows {count}, the total; {shown} is how many are listed, newest first):
  - one: {area}: the newest {shown} of {count} item
  - other: {area}: the newest {shown} of {count} items

**City picker (listing form; replaces the free-text "Pickup area" input)**
- Label: City
- Placeholder (closed): Choose your city
- Search box placeholder (open): Search for a city
- No results: No cities found. Try another spelling.
- Option pattern, with a region (for example "Portland, Oregon, United States"): {city}, {region}, {country}
- Option pattern, without a region (for example "Singapore, Singapore"; used only when the place has no region name in the data, so the empty part and its comma never show): {city}, {country}
- Helper line under the picker: We only store the city you choose, never your street address.
- Error when nothing is chosen: Please choose a city.

**Fallback when no place is chosen or the town is missing**
- Option at the bottom of the list: My city is not listed
- Text field label after choosing it: Your city
- Text field helper: It will show on your listing but not on the map.
(Existing listings with free-text cities appear in the list only, not on the map, until the owner picks a city. No extra string is needed for that.)

**Map control labels (passed to MapLibre as its `locale` option, so they follow the page language)**
Checked against the installed maplibre-gl 6.13.0: the library takes a `locale` object with these ids, and sets the canvas aria-label from `Map.Title`. Only the controls we show need strings.
- NavigationControl.ZoomIn: Zoom in
- NavigationControl.ZoomOut: Zoom out
- Map.Title (canvas accessible name): Map
- AttributionControl.ToggleAttribution: Show map credits
- AttributionControl.MapFeedback: not used (hide this link; it points to the library's own feedback page, not to ours)
- NavigationControl.ResetBearing: not needed (rotation is turned off for a city map); if the compass button is shown, use: Reset north
- Not needed unless enabled later: fullscreen, geolocate (not used: our own Near me button does this; changed 2026-11-03, the old reason "we do not ask for location" is no longer true), globe, terrain, scale, cooperative-gestures help text.
(The zoom labels reuse the library's own English words, so the translation is the normal word for "zoom in" / "zoom out".)
**Can "Map of cities with available items" be the canvas label?** Yes, but then the page would announce the same long name twice (the region container and the canvas inside it). Recommendation: keep "Map of cities with available items" on the region container and use the short "Map" for the canvas (Map.Title). "Map" is the same word as the Map tab, so it is one dictionary entry.

**Attribution and credits**
- On-map attribution control and credit line under the map: OpenFreeMap, © OpenMapTiles, © OpenStreetMap contributors
  - Which wording was used, and why: OpenFreeMap's home page says attribution is required and its terms page says "none specified". The plan follows the stricter page. This line names all three (OpenFreeMap, OpenMapTiles, OpenStreetMap), with the © signs that the OpenMapTiles and OpenStreetMap licences ask for. MapLibre adds its own control from the style file; that control must stay visible and its text should match this line. [TO CONFIRM: the exact attribution string in the style JSON that 1号 uses; if it differs, the style JSON wins. NEEDS REVIEW.]
- Footer or About credit for city data: City data from GeoNames, licensed under CC BY 4.0.
  (Link the name GeoNames to geonames.org and "CC BY 4.0" to the licence page; the link targets are code, not copy.)

### 28.2 Privacy page statements (to merge into section 15 when the map ships)

All lines below are **needs review** (lawyer). They describe the plan, not shipped code. The first two are the exact lines proposed in the plan; the rest are drafted from the plan's section 2 and section 11.

**In "What we collect", replace the Listings bullet's "pickup area" with:** the city you choose for pickup (picked from a public list of cities).
(Current text in section 15: "Listings: titles, descriptions, categories, condition, pickup area, prices you set...". The profile "city or area" bullet is unchanged: it is a free-text profile field and does not feed the map.)

**New subsection "Location and maps" (NEEDS REVIEW)**

What we store about location
- Each listing is linked to a city from a public list of cities. We do not store street addresses, GPS positions or your device location.
- We never ask your browser for your location.
- The only coordinates in our database are the centre points of cities in that list. Nothing about where a visitor is.
- The map shows one circle per city with a count of items. It never shows a pin for a single item or a person.

Maps
- When you open the Map tab, your browser loads map tiles from OpenFreeMap. That service can see your IP address, your browser type, the page you came from, and which part of the map you are looking at. We do not send it your account or listing data. See its terms at openfreemap.org.
- Map tiles load only when you open the Map tab, not when the page loads. [Checked by 1号 on 2026-11-01: on the home page's List view no map host is contacted when the page loads; map tiles are requested only after opening Map.]
- OpenFreeMap uses a content delivery network (Cloudflare) to serve tiles, so your request may pass through it. [TO CONFIRM: Cloudflare's role and where requests are processed; retention of IP addresses by OpenFreeMap or Cloudflare is unknown to us. NEEDS REVIEW.]
- If you do not open the Map tab, no map request is made. The List tab shows the same items as text.
- Map service: the service is run by a third party without a service guarantee. If it is unavailable, the map will not load and you can use the list instead.

Cookies and the map
- [TO CONFIRM: whether the map host sets any cookie. We do not know of one. This must be checked with the network panel and recorded in "Analytics and cookies" before launch. NEEDS REVIEW.]

Credits
- City data comes from GeoNames and is licensed under CC BY 4.0. Map data comes from OpenStreetMap contributors and OpenMapTiles, served by OpenFreeMap.

Questions about maps or your location data: [contact email]. [NEEDS REVIEW]

**Changes to existing privacy lines when the map ships (NEEDS REVIEW)**
- In "Sharing" (the paragraph that names Resend and the hosting providers), add OpenFreeMap as a recipient of visitors' IP addresses when the Map tab is open. Do not add it to the list of processors who receive account data: it receives none.
- The line "This is not a cookie and is not sent to us" (local storage) is unchanged. If the map or the list view remembers the last tab in local storage, add it to that sentence; that is not in the plan, so no string is written here.
- The terms (section 8) need no change for the map; do not add a map promise there.

### 28.3 Note for 7号 (translator)

Keep exactly as written (do not translate, transliterate or localise):
- Service and data names: OpenFreeMap, OpenMapTiles, OpenStreetMap, GeoNames, Cloudflare, CC BY 4.0, openfreemap.org, geonames.org.
- The © signs and the line "OpenFreeMap, © OpenMapTiles, © OpenStreetMap contributors" as a whole: it is a licence credit. Only the word "contributors" may be translated if the local legal convention requires it; if unsure, keep the whole line in English and add nothing. [NEEDS REVIEW]
- Placeholders: {area}, {count}, {city}, {region}, {country}, and the literal [contact email]. City, region and country names inside {city}, {region}, {area} come from the data, so they are not in the dictionaries.

Translate normally: the tab labels (List, Map), all other strings in 28.1, and the privacy statements in 28.2 (privacy lines also need lawyer review in each language). Plurals: "{area}: {count} item / items" needs the plural forms of each language, as in section 23.
Marker counts will change when this section is mirrored: copy documents gain the [TO CONFIRM] and [NEEDS REVIEW] markers written above. Mirror them as they are; report the new counts to me.

## 29. Strings found in the code and not yet in this file (review pending)

Listed from the builder's key list (80 new keys; 73 were not in this file, 7 already were). They are copied exactly as in the code, so the dictionaries and this file agree. They have NOT been through copy review yet: the notes below are my first read, and anything I flag stays in the code until I say otherwise. Where a string repeats a rule from the SQL, the file is named. Legal wording is not invented here.

### 29.1 Strings by area

**Loans and requests (borrower side)**
- You've already asked to borrow this item.
- This person already asked for the item. Answer their request instead.
- Someone is already in line for this item. Join the queue instead.
- You're already in the queue for this item.
- This item isn't available right now.
- This isn't available yet. Please try again later.
- Couldn't send your request. Please try again.
- You have 10 open requests. Wait for some answers before asking for more.  (supabase/13: 10 open requests)
- You've asked for this item too often. Please try again in a few days.  (supabase/13: 3 requests per item in 7 days)
- Requested {date}
- Offered
- Offered {date}

**Borrower cancels their own request (batch G; added 2026-11-03 after the G review, F27; reviewed, wording kept as in the code)**
- **Status line while the item is handed off (no cancel button then):** You're borrowing this item. Return it as agreed with the lender.
- **Button, while the request is pending or approved:** Cancel request
- **Confirm dialog title:** Cancel your request?
- **Dialog text, pending request:** The lender will see that you cancelled it.
- **Dialog text, approved request:** The lender already approved it. Cancelling frees the item for the next person.
- **Dialog buttons:** Go back (existing) / Cancel request
- **Done (status):** Request cancelled.
  (Used in components/request-form.tsx on the item page and in components/incoming-requests.tsx on the borrower's request list.)

**Loans and requests (lender side; since 2026-10-31 the request card is on the loan's message thread, see section 30.5)**
- {name} wants to borrow {item}.
- Approve
- Decline
- Decline this request?
- {name} will see that you said no.
- Request declined.
- Approved. You can now message {name} about the handoff.
- Agree a return time above, and a handoff time and place in the messages below. Mark it as handed off once they have it.  (since 2026-10-31; the line before it, "Agree a handoff time and place in Messages...", was removed)
- Mark as handed off
- Mark as handed off?
- Do this once {name} has the item. When it comes back, check it under Out on loan.
- Marked as handed off.
- Cancel loan
- Cancel this loan?
- {name} will see that the loan was cancelled, and your item is free again.
- Loan cancelled.
- This item is taken down or already out on loan. Relist it, or decline the request.
- You can report damage from one hour after the handoff.  (supabase/13: damage_too_soon, 1 hour)

**Queue**
- {item} is offered to {name}, next in line.
- If they don't answer, you can skip them and offer it to the next person.
- Skip this offer?
- {name} loses this turn, and the next person in line gets the offer.
- Skipped. The next person in line gets the offer.
- You can wait in up to 20 queues at a time.  (supabase/14: 20 live queue entries)
- Couldn't update your queue. Please try again.

**Your listings**
- Listed
- Taken down
- Take down
- Taken down: {title}.
- Taken-down listings are only visible to you. You can relist them any time.
- Relist
- Relisted: {title}.
- Delete this listing
- Delete this listing?
- This deletes {title} and its photos, and anyone waiting in its queue loses their place. This can't be undone. To pause it instead, take it down.
- Deleted: {title}.
- Couldn't delete the listing. Please try again.
- This item has an open request or loan. Answer or finish it first, or take the listing down instead.
- This item is out on loan. Finish the loan first.
- View your listing
- Couldn't publish your listing. Please try again.
- Your listing is saved but not public yet.
- Your listing is saved but not public yet: {count} photos didn't upload.
- You can have up to 25 active listings. Take one down first.  (supabase/11: 25 active)
- You've reached 60 listings. Delete one first.  (supabase/11: 60 in total)
- You've added a lot of listings in the last hour. Please try again later.  (supabase/11: 10 per hour)

**Photos**
- Please add at least one photo.  (error under the Photos field; a listing now needs at least 1 photo)
- Preparing photos…
- Uploading photo {n} of {total}…
- Publishing…
- Each photo can be up to 25 MB. Please choose a smaller one.  (components/listing/photos.ts: input limit)
- We couldn't read one of your photos. Please try a JPEG, PNG or WebP photo.
- You've reached the limit for photos. Delete a listing you no longer need, then try again.  (supabase/12: 150 photos)

**Messages and reports**
- This conversation has reached its message limit.  (supabase/13: 300 per thread)
- You've sent a lot of messages in the last hour. Please wait a bit and try again.  (supabase/13: 30 per hour. supabase/26 changes the limit to 30 texts a minute plus 300 an hour, both raising message_rate_limited; between 26 and the release this text is inaccurate but harmless. The messages batch replaces it with "You're sending messages fast. Wait a bit, then try again.", section 39.4.)
- Couldn't send your report. Please try again.
- You've already reported this. Thanks, we'll take a look.  (supabase/13: one open report per person and target)
- You've sent a lot of reports today. Please try again tomorrow.  (supabase/13: 10 per day)

**Deleted accounts (shown when the other person has deleted their account)**
- (deleted item)
- {item} with Deleted account
- Deleted account about {item}
- A deleted account wants to borrow {item}.
- {item} is offered to a deleted account, next in line.
- {item}, borrowed by <b>Deleted account</b>. Check the item and tell us. This closes the loan.
- Approved.  (confirmation when the other person's account is deleted: the no-name version of "Approved. You can now message {name} about the handoff.")
- The request will be marked as declined.  (no-name version of "{name} will see that you said no.")
- Do this once the item has been handed over. When it comes back, check it under Out on loan.  (no-name version of "Do this once {name} has the item...")
- The loan will be cancelled, and your item is free again.  (no-name version of "{name} will see that the loan was cancelled...")
- This turn is skipped, and the next person in line gets the offer.  (no-name version of "{name} loses this turn...")
(The label "Deleted account" itself is already in sections 16 and 17.6. These eleven (six naming the deleted account, five no-name versions of lender lines in components/incoming-requests.tsx) use the same words in full sentences, so word order can be adjusted per language. "<b>...</b>" is formatting markup: keep it in the translation around the same words.)

**Site-wide (alpha wording)**
- {site} is a non-profit and still in alpha. Here is what we've changed so far.
- {site} is in alpha, so your notes really help. Tell us what's broken, confusing, or missing.
(The stage word in the code is now "alpha"; this file already says alpha in sections 1, 18, 19 and 20. Section 26's intro and one changelog line were updated to match; the older changelog line about the pre-alpha tag describes the 2026-10-19 release and stays as history; on 2026-12-25 it was reworded to "The site got a new name and a pre-alpha tag." for the rename, section 43.)

### 29.2 First read: points to settle (nothing changed in the code)
- "Take down" / "Taken down" is the word used for hiding a listing. Keep it everywhere (do not mix with "hide" or "unlist"); the action "Relist" is its opposite.
- "Offered" has no object. It labels a queue state. Check that it reads clearly next to "Offered {date}".
- The limit messages say "a lot of" instead of giving numbers for rate limits (listings per hour, messages per hour, reports per day). That is fine: the numbers can change in SQL without a copy change. Where the code does show a number (10 open requests, 25 active listings, 60 listings, 20 queues, 25 MB), those numbers must match the SQL. If a limit changes in SQL, change the string too.
- "Couldn't ... Please try again." is the shared error style and matches the rest of the site.
- Spelling: decided on 2026-10-24 to use "handoff" everywhere (no hyphen); "handed off" stays for the status. The three lines that said "hand-off" (17.7 open-loan warnings, section 15 deletion sentence) were changed.

### 29.3 Fair use limits (DRAFT, needs review; for the terms or an FAQ, not for content/legal)
To keep the site fair and stop abuse, we limit how much one person can do in a short time, such as how many listings, requests, messages or reports they can send. These limits may change, and we may remove content or restrict an account that abuses the site.
(Second, shorter option for an FAQ: To keep things fair, each person has limits on how many listings, requests, messages and reports they can make at once or in a short time. If you reach one, wait a while and try again.)
[NEEDS REVIEW: legal wording, especially "we may remove content or restrict an account". The limits themselves are in supabase/11, 12, 13 and 14, none of which has been run yet. Do not put exact numbers in the terms; they can change.]

## 30. Lending, return time, edit listing and request card (UI round of 2026-10-31)

Written from the 64 new and 7 removed strings 1号 listed (g-keys.txt; 1号 then applied my rewordings, h-keys.txt, on 2026-10-31, and this section now shows the final code wording) and from reading the code (read only: app/[locale]/lending/, app/[locale]/item/[id]/edit/, components/incoming-requests.tsx, components/request-form.tsx, components/list-form.tsx, components/borrowing/shared.ts, components/listing/shared.ts, components/messages/thread-view.tsx). Every string below is copied from the code. Nothing here is waiting on a change any more. Money: nothing here takes or holds a payment, and no line promises that anyone will answer, hand over or return on time.

### 30.1 Lending page (/lending, signed-in only)

"List" is now "Lending". The page is the lender's tab: what is ready to hand over, what is out on loan, and the person's own listings.

**Page title, browser tab title, header link, bottom-bar tab:** Lending
**Subtitle:** What you have lent out, and your listings.
**Button (opens the list form, 30.2):** List your gear
**Heading, approved and waiting for the handoff:** Ready to hand over
**Heading, handed over:** Out on loan
**Short line when nothing is out (shown under "Out on loan" when there is something ready):** Nothing of yours is out right now.
**Empty state (nothing ready and nothing out):** Nothing of yours is out on loan right now. To lend something, press List your gear.
(Below these sections the page shows "your listings" from the existing My listings block; its strings are in section 29.1, "Your listings".)

**Card for a loan that is ready to hand over**
- Card title with a name: {item}, for {name}
- Card title, borrower account deleted: {item}, for a deleted account
- Return line: one of the three lines in 30.4 (Return time not agreed yet / Proposed return time: {date} (not agreed yet) / Agreed return time: {date})
- Hint: Agree the return time and the handoff in Messages, then mark it as handed off there.
- Button (goes to the loan's message thread, 30.5): Open the request
("{item}, for {name}": {name} is a link to the borrower's profile. The date is shown with the time zone abbreviation, e.g. "Nov 7, 2026, 5:00 PM EST".)

**Me page entry (phones) and profile link**
- Title: Lending
- Subline: Your listings, and what you have lent out

### 30.2 List form page (/lending/new)

The form and its page text are unchanged (section 4: title "List your gear", the intro, the reassurance line, the field helpers). Only the address changed from /list to /lending/new; /list redirects. On phones the back bar returns to Lending.

### 30.3 Edit listing (/item/{id}/edit, owner only)

The owner of a listing sees "Edit listing" on the item page instead of the request button. It opens the same form as 30.2, filled in.

**Link on the item page and page title (h1, browser tab, back bar):** Edit listing
**Button on each card in My listings (Lending page):** Edit
**Photos block, list label for screen readers:** Photos on this listing
**Remove button for one kept photo (icon only; screen reader label):** Remove photo {n}
**Line under the kept photos (plural: one / other):**
- one: {count} photo kept. New photos are added after it.
- other: {count} photos kept. New photos are added after them.
**When every kept photo was removed:** No photos kept. Add at least one below.
**Visibility field label and radio group name:** Visibility
(Options are the existing "Listed" and "Taken down", with the existing helper "Taken-down listings are only visible to you. You can relist them any time.")
**When the item is out on loan (replaces the options):** This item is out on loan, so you can't take it down until the loan is finished. You can still change the other details.
(Changed 2026-10-31: the earlier "...it stays on loan until the loan is finished" said the same thing twice and did not say what the person cannot do.)
**After saving:** Changes saved.
**Link after saving:** Back to your listings
**Relist refused, the listing has no photos (shown on the listing's card in My listings, and returned by the Relist action):** This listing has no photos, so it can't be relisted. Edit it to add a photo first.
(Replaces "This listing has no photos, so it can't be relisted. Delete it and list it again with photos.", which is no longer true because a listing can now be edited.)
(The existing strings for saving stay: Save changes / Saving… / Couldn't save your changes. Please try again.)

### 30.4 Return time (every loan has one; the people agree it)

How it works (user decision 2026-10-31, replaces the first version of this section):
- The borrower does not pick a time when asking. The lender proposes a return time when approving the request.
- The borrower accepts it or suggests another. After that either person can propose a new time in the loan's message thread, and the other person accepts it or suggests another.
- Once agreed, the agreed time stays in force until the other person accepts a new proposal. A new proposal never removes it; it is shown separately, and there is at most one pending proposal at a time (user decision F3, supabase/18-return-time-stands.sql; wording in 30.4f, in the code since 2026-11-01).
- "Mark as handed off" works only once both people agreed a return time and that time is still ahead. A pending proposal does not block it. After the handoff, a longer loan is simply a new proposal.
- The time is at most 30 days from now. It is shown in the viewer's own time zone.
- The item page shows everyone, with no names, when the item is expected back (30.4d).
- It is an arrangement between the two people: the site does not enforce it, send reminders about it or charge anything for being late (supabase/16-loan-return-date.sql: "Display only: there is NO overdue enforcement, reminder or penalty"). [NEEDS REVIEW: (1) confirm with the lawyer that the terms (section 8) do not need a sentence saying the return time is an arrangement between the people. (2) The item page shows the expected return time to anyone, also visitors who are not signed in (supabase/16: item_return_time is granted to anon). Section 15, "What other users can see", now says so (added 2026-10-31 by the user's decision, as a draft pending lawyer review); the terms (section 8) are unchanged.]

**30.4a Approve dialog (lender)**
- Title: Approve this request?
- Body: Propose a return time. The borrower can accept it or suggest another one in the messages.
- Field label: Return by
- Date button, nothing chosen: Choose a date  (no separate screen reader label; the visible text is the name)
- Date button, screen reader label, date chosen: Return date: {date}  ({date} is written the same way as the visible date on the button)
- Calendar, previous / next buttons: Previous month / Next month
- Hour list, placeholder and screen reader label: Hour
- Minutes list, placeholder: Min
- Minutes list, screen reader label: Minutes
- Hint under the field: Up to 30 days from now. Times are in your time zone ({zone}).
- Hint before the page has loaded in the browser: Up to 30 days from now.
- Buttons: Approve / Go back
- After approving: Approved. You can now message {name} about the handoff.  (no-name version: Approved.)
(Time zone rule: {zone} and the zone shown after each date are always the short abbreviation, e.g. EST. If the page language only has an offset for that zone (e.g. GMT-5, GMT+1), the common English abbreviation is used when one exists, else the offset. Source: timeZoneLabel in components/request-form.tsx.)

**30.4b Return time block on the request card (both people, on the loan's message thread)**
The block's first line says where the time stands:
- Nothing proposed: Return time not agreed yet
- Proposed by the viewer: Proposed by you: {date}
- Proposed by the other person: Proposed by {name}: {date}  (the name is not a link here)
- Proposed by a person whose account is deleted: Proposed by a deleted account: {date}
- Both agreed: Agreed return time: {date}
A note under it, depending on the state:
- Nothing proposed: Propose a return time. The other person can accept it or suggest another one.
- Proposed by the viewer, waiting: Waiting for {name}.  (shown only when the other account still exists)
- Proposed by the other person: Waiting for your answer
- Proposed time has passed: This proposed time has passed. Suggest another time.
- Agreed, time has passed, borrower sees: The agreed return time has passed. Agree a new one before the handoff.  (the lender sees the same sentence as an error next to "Mark as handed off", 30.4c)
- Agreed, time has passed, loan handed over: The return time has passed.
Buttons:
- Accept this time  (only the person who did not propose)
- Propose a return time  (nothing proposed yet)
- Change your proposal  (the viewer proposed it and it is not agreed yet)
- Suggest another time  (all other cases)
Proposal field:
- Field label: New return time
- Note, when an agreed time exists: The agreed time stays until the other person accepts the new one.
- Buttons: Send proposal / Go back
- Confirmations: Proposal sent. / Return time agreed.

**30.4c Mark as handed off (lender)**
- The dialog shows: Agreed return time: {date}
- If not agreed yet, the error is: You can mark it as handed off once you both agree a return time.
- If the agreed time has passed: The agreed return time has passed. Agree a new one before the handoff.

**30.4d One-line forms in lists and on the item page**
Same three lines as in 30.4b, used in the Messages list, the Ready to hand over card, Out on loan and the item page:
- Return time not agreed yet
- Proposed return time: {date} (not agreed yet)
- Agreed return time: {date}
On the item page, shown to everyone and with no names (the countdown is worked out in the visitor's browser and is formatted by the code in the page language, e.g. "in 3 days", "in 5 hours"; do not translate it separately):
- Agreed and still ahead: Expected back {date} ({countdown})
- Same, before the browser clock is known: Expected back {date}
- Agreed, time has passed: The return time has passed.
- Proposed only: Proposed return time: {date} (not agreed yet)
- Nothing proposed: Return time not agreed yet

**30.4e Errors (under the field or in the card)**
- Nothing chosen: Please choose a return date and time.
- In the past: Please choose a return time later than now.
- More than 30 days away: The return time can be at most 30 days from now.
- Loan already over: The return time can't be changed once the loan has ended.
- Someone else's loan: Only the lender and the borrower can change the return time.
- You proposed it yourself, so you cannot accept it: You proposed this time. The other person needs to accept it.
- The other person changed it while you were looking: The return time was changed in the meantime. Check the new one.
- A borrower sets a time when asking (not possible in the screens; a safety message): The lender proposes the return time when approving the request.

**30.4f Agreed time stands (F3, in the code since 2026-11-01)**

Contract: supabase/18-return-time-stands.sql (3号). The card shows up to two lines: the agreed time (if any), and under it the pending proposal (if any). Before the first agreement there is only the proposal. Lines not listed here are unchanged.

Card states (first line / second line / note / buttons):
- Agreed, nothing pending: Agreed return time: {date} / (none) / (none) / Suggest another time
- Agreed, the viewer's proposal pending: Agreed return time: {date} / New time proposed by you: {date} / Waiting for {name}. / Change your proposal
- Agreed, the other person's proposal pending: Agreed return time: {date} / New time proposed by {name}: {date} / Waiting for your answer / Accept the new time, Suggest another time
- Agreed, proposal pending from a deleted account: Agreed return time: {date} / New time proposed by a deleted account: {date} / Waiting for your answer / Accept the new time, Suggest another time
- Not agreed, the viewer's proposal: Proposed by you: {date} / (none) / Waiting for {name}. / Change your proposal
- Not agreed, the other person's proposal: Proposed by {name}: {date} / (none) / Waiting for your answer / Accept this time, Suggest another time
- Not agreed, proposal from a deleted account: Proposed by a deleted account: {date} / (none) / Waiting for your answer / Accept this time, Suggest another time
- Nothing agreed and nothing proposed (only older loans): Return time not agreed yet / Propose a return time. The other person can accept it or suggest another one. / Propose a return time
("Waiting for {name}." is left out when the other account is deleted, as before. A pending time that has passed shows the existing note "This proposed time has passed. Suggest another time." and no Accept button; the agreed time above it still stands.)

New strings:
- New time proposed by you: {date}
- New time proposed by {name}: {date}  (the name is not a link, as in "Proposed by {name}: {date}")
- New time proposed by a deleted account: {date}
- Accept the new time  (button when an agreed time exists; "Accept this time" stays for the first agreement)

Changed strings (old -> new; the old ones are gone from the code and the dictionaries):
- Under the proposal field when an agreed time exists: "This replaces the agreed time until the other person accepts the new one." -> "The agreed time stays until the other person accepts the new one."
- Agreed time passed before the handoff (borrower note, and the lender's error next to "Mark as handed off", 30.4c): "The agreed return time has passed. Propose a new one before the handoff." -> "The agreed return time has passed. Agree a new one before the handoff."  (a proposal alone no longer unlocks the handoff; it must be accepted)

Unchanged and still correct: the handoff dialog line "Agreed return time: {date}" and its error "You can mark it as handed off once you both agree a return time."; the list lines in 30.4d (lists show the agreed time when there is one, otherwise the proposal; the Messages list adds "Waiting for your answer" when the other person's proposal is pending); the item page (agreed time, or before agreement the proposal, never a newer pending proposal); "The return time has passed." after the handoff; the approve dialog; the errors in 30.4e.

### 30.5 Request card on the loan's message thread

The lender's request card moved from the profile page to the loan's message thread, above the messages (/messages/{loanId}). Waiting requests also show in the Messages list (30.6). Messaging opens only after the lender approves.
(30.5 and 30.6 are replaced by section 39 when the messages batch ships.)

**Card title, lender view**
- Waiting or approved: {name} wants to borrow {item}.  (existing)
- Handed over: {name} has {item}.
- Anything else (declined, cancelled, returned): {name} asked to borrow {item}.
**Card title, borrower view**
- Handed over: You're borrowing {item} from {name}.
- Anything else: You asked to borrow {item} from {name}.
**The same lines when the other person has deleted their account**
- A deleted account wants to borrow {item}.  (existing, section 29.1)
- A deleted account has {item}.
- A deleted account asked to borrow {item}.
- You're borrowing {item} from a deleted account.
- You asked to borrow {item} from a deleted account.
(In the lines with {name}, the name is a link to the person's profile.)

**Hint on the card**
- Lender, approved: Agree a return time above, and a handoff time and place in the messages below. Mark it as handed off once they have it.
- Lender, handed over: When it comes back, check it under <link>Out on loan</link> in Lending.
  ("<link>...</link>" is a link to the Lending page: keep the markup around the words "Out on loan".)
- Borrower, approved: Agree a return time above, and a handoff time and place in the messages below.
**On the item page, the borrower's own request box, after the lender approved:** The lender approved your request and proposed a return time. In Messages, accept it or suggest another, and agree a handoff time and place.
**Once the return time is agreed and still ahead (from 1号's browser test on 2026-10-31, in the code since 2026-11-01; the hints above stay for when no time is agreed yet, or the agreed time has passed):**
- Lender, approved: Agree a handoff time and place in the messages below. Mark it as handed off once they have it.
- Borrower, approved: Agree a handoff time and place in the messages below.
- Item page, the borrower's own request box: Your request is approved and the return time is agreed. In Messages, agree a handoff time and place.
(No existing string fits: the old "Agree a handoff time and place in Messages..." was removed and is in no dictionary.)
**Note under the thread while the request waits, lender view:** Messaging opens once you approve the request.
**Note under the thread while the request waits, borrower view:** Messaging opens once the lender approves the request.
**Section heading for queue offers on your items:** Queue offers on your items
**Empty state for queue offers:** No offers waiting right now.
(Removed on 2026-10-31: "Requests for your items" and "No requests right now.", because requests no longer have their own list. The existing queue strings stay: Offered / Offered {date} / {item} is offered to {name}, next in line. / Skip.)

### 30.6 Messages list and Profile

**Messages list: empty state:** No conversations yet. Requests you send or get show up here.
**Messages list: status under a conversation whose request is not answered yet**
- You are the lender: Waiting for your answer
- You are the borrower: Waiting for the lender's answer
**Messages list: open loan:** the return time line from 30.4d; when the other person proposed a time, a second line says: Waiting for your answer
**Profile: link block to Messages (shows only when something is waiting; plural: one / other)**
- one: {count} request waiting for your answer
- other: {count} requests waiting for your answer
- one: {count} queue offer not answered yet
- other: {count} queue offers not answered yet
(The profile page no longer lists requests; the two lines are one link to Messages.)

### 30.7 Wording proposals

First pass (applied by 1号 on 2026-10-31, all in the code): the return-time-missing error, the out-on-loan lock text, "The return time can't be changed once the loan has ended.", the date button labels (WCAG 2.5.3), the Lending button "List your gear", and the time zone shown as an abbreviation.

Second pass (return-time redesign, 2026-10-31): the 31 new strings were reviewed and all are fine as written (plain, no emoji, no promise of delivery, payment or on-time return, "handoff" spelled as one word, no names on the public item page). 1号 applied the three rewordings on 2026-10-31 (final wording is in 30.5):
1. Borrower's approved box on the item page -> "The lender approved your request and proposed a return time. In Messages, accept it or suggest another, and agree a handoff time and place."
2. Lender's approved hint on the card -> "Agree a return time above, and a handoff time and place in the messages below. Mark it as handed off once they have it."
3. Borrower's approved hint on the card -> "Agree a return time above, and a handoff time and place in the messages below."

### 30.8 Note for 7号 (translator)

Translate normally: everything above. Everything is final. Earlier wordings that are gone and must not be translated: "List an item", "Choose a return date", "Please choose the date and time you'll return it by.", "Return by {date}", "No return time set yet.", "Set return time", "Change return time", "Save return time", "Return time changed.", "Only the lender can change the return time.", "This return time has passed. Set a new one.", and "Agree the handoff in Messages, then mark it as handed off there.".
- Plurals (one / other forms): "{count} photo(s) kept ..." (30.3), "{count} request(s) waiting for your answer", "{count} queue offer(s) not answered yet" (30.6). Use the plural forms of each language, as in section 23.
- "<link>Out on loan</link>" (30.5): keep the tags around the words that name the "Out on loan" heading. In every language the words inside the tags must match the translation of the heading "Out on loan" and of the page name "Lending".
- "Min" (30.4) is a short form of "Minutes" and must stay short; "Hour" is the label of a list of hours.
- "{item}, for {name}" and "A deleted account has {item}." are sentence fragments built from three parts; word order may change per language.
- "Ready to hand over" is a heading about the action (hand over), not the noun "handoff". Keep "handoff" for the noun everywhere else.
- Dates in the return time lines ("Agreed return time: {date}" and the others) are formatted by the code; do not translate the date. "({countdown})" in "Expected back {date} ({countdown})" is a relative time (e.g. "in 3 days") made by the code in the page language: keep the parentheses and the placeholder.
- "Return by" is still used, but only as the field label in the Approve dialog.
- "Waiting for your answer" is used in two places (a request waiting for the lender, and a proposed time waiting for you): one translation for both is fine.

## 31. Home page: search, quick filters and item rows (navigation change of 2026-10-31)

User decision 2026-10-31: the home page (phones and desktop) is laid out like a shopping app's home in our own style. From top to bottom: a search field, a row of chips, rows of items, then the existing sections. Strings marked "existing" are already in the code and dictionaries; reuse them as they are. Final wording from 1号, 2026-11-01. Update 2026-11-01: Browse merged into the home page; search and chip results replace the item rows in place, and /browse redirects to /. New keys in this section and section 32: "Quick filters", "Just listed", "{count} free item(s)", "{count} item(s) ready to borrow", and the Language page description.

### 31.1 Top bar (phones)

**Queue button (round, icon only, top right of the home top bar)**
- Screen reader label: My queue  (existing: header link and queue page title)
- Icon: Lucide ListOrdered, as in the desktop header link, decorative (aria-hidden). No count badge.

**Me button (next batch, section 41.4; round, at the end of the phone top bar, after the queue button on Home)**
- Screen reader label: Me  (existing: the old bottom-bar tab label)
- Icon: our own Me icon from the bottom bar, with its tap animation (none under Reduce Motion), decorative. Hidden on /login and /signup.

### 31.2 Search field

Full width, at the top of the page. The results show in place on the home page.
- Label (screen readers): Search gear  (existing)
- Placeholder: Search tents, cameras, games…  (existing)
- Submit button (icon only; screen reader label): Search  (existing)
(A real search field that submits to /?q=..., as built by 1号. A new search keeps the current category and drops the city and Free / Ready to borrow. It always opens the List view, because the map is not filtered by search words (a search on the Map would look as if nothing happened). The same on phones and desktop. Same strings as the desktop header search. The hero no longer has its own search field.)

### 31.3 Chips (one row, scrolls sideways)

In order: **All**, **Free**, **Ready to borrow**, then the 8 categories (Hand tools, Cameras, Camping, Games, Instruments, Sports, Kitchen, Party & events, all existing). Each chip shows the results for that filter in place.
- All  (existing; on phones too since 2026-11-01, as on desktop. Selected when no filter is on. With search words, it keeps them and removes the category.)
In the city view (a city picked on the map), no chip is marked as selected, because tapping any chip leaves that city. The city counts as a filter, so All is not selected there either.
- Free  (existing: the price label "Free" on item cards and in the list form; same meaning, items you can borrow without a fee)
- Ready to borrow  (existing: the item status label; chosen 2026-10-31 instead of a new "Available now", so it matches the "Ready to borrow now" row and needs no new translation)
- Group name for screen readers (nav): Quick filters  (new)
Addresses: Free opens /?free=1, Ready to borrow opens /?ready=1, a category opens /?category={slug}.
**Count line above the results (read out when it changes), only with ?free=1 or ?ready=1 and no search words or category (plural: one / other):**
- one: {count} free item
- other: {count} free items
- one: {count} item ready to borrow
- other: {count} items ready to borrow
(new; with a category or search words the existing count lines apply, e.g. "{count} items in {category}")

### 31.4 Item rows

Each row has a title, cards that scroll sideways and, except Just listed, a "See all" link (existing). A row with no items is not shown, so no empty-row line is needed.
- Ready to borrow now  (existing; See all opens /?ready=1)
- Just listed  (new: the newest listings; no See all link, removed 2026-11-01 by user decision)
- One row per category that has items, titled with the category name  (existing; See all opens /?category={slug})
- Near you  (new 2026-11-03, the first row when shown: up to 12 of the newest 120 listings whose public area is within 50 km of you, nearest first, with a distance badge. Shown only when location is allowed and at least one listing is that close, even if it repeats a row below (an exception to the no-repeat rule, owner decision D3). No See all link. Worked out in the browser; see section 15, "Your device location".)
**Empty catalogue (no items at all, rows replaced by one box):** Nothing here yet. Be the first to <link>list something</link>.  (existing, section 7)

### 31.5 The rest of the page

Below the rows, unchanged: the hero (section 2), the counts (items listed / members / platform fees), How it works (section 3) and the non-profit section (section 5). The hero loses its own search field (decided 2026-10-31): the top search field is the only one. No string changes.

## 32. Language page (second level)

Opened from the "Language" row on the Me page (section 18.3); signed out, from the footer or directly at /{locale}/language, which is public. The desktop header no longer has a language switcher; the footer keeps its switcher as it is (section 22).

Redesigned 2026-11-05 (owner's choice, section 40): one grouped list with a row per language, no Save button; tapping a row opens a confirm dialog written in that row's language. Replaces the radio list with Save.

**Page title (h1, browser tab, back bar):** Language  (existing)
**One-line description under the title:** Choose the language for the site. Your choice is saved on this device.  (existing; confirmed by 1号: the choice is kept only in the pa_locale cookie, not in the account, matching section 15: "A language cookie remembers the language you chose. It lasts 1 year.")
**Each row:**
- First line: the language in its own name ("English", "Français", "日本語"…), from the code (nativeName in i18n/config.ts), not translated, tagged with that language and direction.
- Second line: that language's name in the page language, from the 12 "language name::" strings in section 40 (e.g. on the Simplified Chinese site: "Español" / "西班牙语"). Not shown when it reads exactly the same as the first line: always on the current language's row (each dictionary names its own language exactly as its nativeName), and also where both spellings match, e.g. "Tagalog" on the English site (6号's rule, agreed 2026-11-05).
**Current language:** a check icon (decorative), with no extra word or sentence (decided 2026-10-31: no "Current" label). Screen readers get it from aria-current="true" on that row. Its row opens no dialog.
**List name for screen readers:** Language  (existing)
**Confirm dialog (tapping another language's row):** written entirely in the TARGET language (its own dictionary, lang and dir; Arabic is right to left), so the person sees what they are switching to. {language} is the target language's own name (nativeName), e.g. "¿Cambiar a Español?" in Spanish.
- **Title:** Switch to {language}?
- **Line:** The site will show in this language on this device.  ("this language" is the language the dialog is written in; no placeholder, so no language has to bend a name into a sentence twice.)
- **Buttons:** Cancel (existing key, from the target dictionary) / Switch (key "language dialog::Switch", a verb; kept apart from the on/off switch control in This device)
- Switch remembers the choice (the pa_locale cookie) and opens the same page in that language, as Save did. Cancel or Escape closes the dialog and changes nothing; focus goes back to the row. Tapping outside does nothing (an alert dialog, like iOS alerts). The two buttons keep a fixed order and style (Switch filled, Cancel outlined; on phones a bottom sheet with Switch on top), so someone who can't read the target language can still find Cancel.
(The old "Save" key stays: the loan card dialogs still use it. The footer language menu is unchanged: it switches at once, without this dialog.)
(No change to the legal-page notice: translated terms and privacy pages keep their unofficial translation notice, section 21.)


## 33. Live updates and read tracking (realtime batch, after the alpha release)

Source: docs/realtime-plan.md (4号), sections b5, c5 and c7. Nothing here is in the code yet. [PENDING: the whole section waits for the realtime batch and 1号's final keys.]
(Update 2026-11-05: the messages batch takes the unread count, "9+" and "New message from {name}" now (section 39.1 and 39.2; the count is now "{count} unread", because cards count too), and replaces "This loan was updated." with the card sentences in 39.14. The read-time half of 33.2 is in the privacy draft in 39.18; the live-updates half still waits for the realtime batch.)

### 33.1 New strings (PENDING)

- **Unread badge and the tab or link it sits on, screen reader name (plural: one / other):**
  - one: {count} unread message
  - other: {count} unread messages
  (The visible badge is hidden from screen readers; this string is the name. No badge when there are 0 unread.)
- **Visible badge above 9:** {count}+  (shown as "9+"; kept as a string because some languages put the plus sign elsewhere)
- **Screen reader announcement in a conversation when a message arrives:** New message from {name}
- **Screen reader announcement when the loan card changes because of the other person:** This loan was updated.
(No visible "connection lost" message: the page catches up by itself. Copy check: nothing here says the other person has read anything; there are no read receipts.)

### 33.2 Privacy page sentence (DRAFT, staged here; not yet in docs/legal-drafts or content/legal)

To go into docs/legal-drafts/en/privacy.md, section "What we collect", as a new bullet right after "Borrowing records" (line 19 today), when the realtime batch ships:

- **Read times and live updates (DRAFT, needs review):** for each conversation, we store when you last opened it, only to count your unread messages. Only you can see this, the other person is not told when you read their messages, and it is deleted with your account. Live updates on the page go through Supabase, our database provider: each update notice contains only internal IDs and a status, never message text or names, and is deleted after about 4 days. [NEEDS REVIEW: based on docs/realtime-plan.md b5 and c7; supabase/18-realtime.sql is not written or run yet. Check the 4-day figure against Supabase's documentation before publishing.]

(Why it is staged here and not in the draft file: bun run i18n:check fails when content/legal/en/privacy.md differs from docs/legal-drafts/en/privacy.md, so a draft-only change would break the check for everyone until it is copied. When the batch ships: paste the bullet into the draft, translate it into the 11 copy docs and drafts, then 1号 or I copy all 12 to content/legal and check with cmp.)

## 34. Findings round strings (2026-11-01)

Written by 1号 during the findings round and reviewed here. Plain, no emoji, no promise of payment or on-time return.

- **Request form, the owner changed the damage price while the borrower had the page open (supabase/17):** The damage price for this item just changed. Please check it again before you send your request.  (kept as written)
- **Skipping a queue offer that is no longer waiting (answered, skipped or expired, e.g. in another tab):** This offer isn't waiting any more. It was already answered, skipped or ran out of time.  (changed 2026-11-01 from "This offer isn't waiting any more. It was answered or skipped already.", because the offer can also have run out of time; in the code and the dictionaries)
- **List form, the database refused a photo path (invalid_photo_path, supabase/11):** Couldn't save your photos. Please choose them again.  (kept; shared "Couldn't ... Please ..." error style)

**Delete account failed after the first step had already run (2026-11-01).** Which notice shows depends on the path (components/settings/actions.ts). If nothing had changed yet, the plain "Couldn't delete your account. Please try again." shows.

Main path (once supabase/20 is applied; the first step, prepare_account_deletion, closes any open requests and loans, ends queue offers on the person's items and takes the listings down; none of that can be undone):
- Photos were removed too: Your account wasn't deleted. Any open requests and loans were closed, and your listings are taken down without their photos. It's safe to try again. To relist a listing, add photos to it first.
- No photos removed, the person had listings: Your account wasn't deleted. Any open requests and loans were closed, and your listings are taken down. It's safe to try again.
- No photos removed, no listings: Your account wasn't deleted. Any open requests and loans were closed. It's safe to try again.
(Written from 4号's review: a person who gives up at this point must still learn that their requests and loans were closed. "Queue offers" is left out on purpose: the person's own places in other people's queues are not touched, so naming offers could mislead them about their own queue. "yet" was dropped, because the person may not try again.)

Older path (before supabase/20 is applied; it closes no requests or loans, it only takes available listings down; these two notices will be deleted once 20 is in production):
- Photos were removed too: Your account wasn't deleted yet. Your listings are taken down and their photos were removed. It's safe to try again. To relist a listing, add photos to it first.
- Listings taken down, no photos removed: Your account wasn't deleted yet. Your listings are taken down for now, so it's safe to try again.
(The first replaces "Your account wasn't deleted, but photos were already removed from your listings.", which is gone from the code and the dictionaries.)

## 35. Appearance page (second level)

A public page at /{locale}/appearance, also reachable signed out, laid out like the Language page (section 32). The choice applies at once. Opened from the "Appearance" row on the Me page (phones) or the "Appearance" item in the desktop account menu when signed in (since 2026-11-05, section 40; before that, from a row in Settings); signed out, at its address (the footer theme menu changes the theme directly, without opening the page). Without in-site history, the back bar goes to the Me page when signed in (like the Language page), and to Home otherwise. No new strings.

**Page title (h1, browser tab, back bar):** Appearance  (existing)
**One-line description under the title:** Choose how the site looks on this device.  (existing)
**The choices:** System / Light / Dark as radio rows, each with its one-line description (section 24).
**Group name for screen readers (radio group):** Theme  (existing)

## 36. Page header buttons docked in the phone top bar (BodyHeader, 2026-11-01)

On phones, a button in a page's header area (BodyHeader) docks at the end of the top bar once you scroll past it. From 360px wide, a docked button shows its icon and a short label (the `short` prop of BodyHeaderButton); below 360px it shows the icon only. Its accessible name stays the full label. The short label must appear word for word inside the full label, so the visible text is part of the accessible name (WCAG 2.5.3); translations follow the same rule.

- **Lending page, "List your gear" (Plus icon), short label:** List
  (Key "body header short::List", kept apart from the browse view tab "List", which is a noun.)
- **Me page, "See your public profile" (UserRound icon), short label:** Public profile
  (Key "body header short::Public profile".)
- **Me page, "Account settings" (Settings icon), short label:** Settings
  (Key "body header short::Settings", added 2026-11-05 with the rename, section 40. Before that the link said "Settings" and docked with its full text. Each translation's short label appears word for word inside its "Account settings".)
- **Report on a public profile:** no longer docks (section 39.5, it moved into the "More actions for {name}" menu).
- **Docked title, tapped to scroll back to the top (accessible name of the title button, read aloud, never shown):** {title}, back to top
  (Key "docked title::{title}, back to top". {title} is the page title, which can be a person's or an item's name; the code isolates it with bdi. Example: "Lending, back to top". Translations may move {title}. The visible text is the title itself, so it is part of the name (WCAG 2.5.3).)

## 37. Meeting address, approximate areas and the map (batch G, 2026-11-02)

Source: the location redesign v2 (design file of 2026-11-02, with the owner's decisions of the same day: Geoapify as the address service (switched to LocationIQ later the same day), worldwide, a preview pin that can't be dragged, the borrower sees the exact address only while the loan is approved or handed off, and "Search this area" plus a Newest / Nearest sort). Nothing here is live until batch G ships. Every string is new unless marked "existing". Voice: game-style, friendly, direct; no emoji. Distances and numbers are formatted by the code in the page language ({count}, {distance}); {area}, {address}, {label}, {name} and {lender} come from data and are never translated.

### 37.1 Listing form: meeting place (map picker)

Rewritten 2026-11-02 for the map picker (user decision): a fixed pin in the middle of a map; the lender moves the map, then taps "Use this spot", which fills in an address the lender can edit. A search box above the map moves it there; "Use my current location" only centres the map. On phones this is step 8 of the step-by-step form (section 38: "Where will you hand it over?"); from md up it sits in the one-page form. Replaces the city picker and its fallback (section 28.1) and the "Pickup area" helper (section 4).

**Field and helper (existing)**
- **Field name (overview, "Edit {section}", the one-page form):** Meeting address
- **Helper under the step title or field name:** Where you'll hand it over: a library, a park entrance or your door. Others only see the rough area until you approve a request.  (Replaced in map batch phase 2: 42.6 A.)

**Map and pin**
- **Instruction above the map:** Move the map until the pin is on your meeting place, then tap Use this spot.
- **Map region label (screen readers):** Map for choosing the meeting place
- **Button under the map:** Use this spot
- **After the map was moved again since the last confirm:** You moved the map. Tap Use this spot to use the new spot.
- **Next or Publish tapped with no confirmed spot:** Choose the meeting place on the map, then tap Use this spot.
- **Read out after confirming (polite live region):** Meeting place set: {address}
- **Use this spot tapped while zoomed out (below zoom 14):** Zoom in closer until you can see the streets, then tap Use this spot.
- **While the address for the spot is looked up (status, existing):** Looking up the address…
- **No address found for the spot (the address box stays empty and editable):** We couldn't find an address for this spot. Type one in the box below.
- **Caption under the shaded public area (also on the overview):** Others see the shaded area, not the pin.  (Replaced in map batch phase 2: 42.3; on the overview 42.6 C.)
- **Shown instead of the map if it fails to load:** The map could not load. Search for the address, then tap Use this spot.

**Search box (above the map; it moves the map, it doesn't set the spot)**
Changed 2026-11-03 (owner decision): the browser asks OpenStreetMap's Nominatim, with LocationIQ through our server as the automatic backup. Nominatim's usage policy forbids search-as-you-type, so a search runs only on Enter or the Search button, with no suggestions while typing.
- **Visible label above the box (also its accessible name):** Find a place
- **Placeholder:** Type an address or place
  (Replaces "Start typing an address", which suggested results while typing.)
- **Button next to the box (existing):** Search
- **Helper under the box:** Results show after you press Search.
- **Results list after a search (screen readers):** Search results
  (Replaces "Address suggestions".)
- **Status read out when results arrive (polite, plural; 4号 R3, 2026-11-03):** {count} places found
  (one: "1 place found"; other: "{count} places found". With no results the existing no-results line is used instead.)
- **Read out after a search moves the map (screen readers only):** Map moved to {label}
- **Errors (existing):** We couldn't find that address. Check the spelling, or try a nearby street or place. / Address search isn't working right now. Please try again in a moment. / That's a lot of lookups. Please wait a minute and try again.
- **No place name for the spot, neither the area nor the wider area (open water, remote areas; R3 L1, 2026-11-03; replaces "Address search isn't working right now" in that case):** We couldn't find a place name for this spot. Move the map so the pin is nearer a street or town, then try again.
- No separate "busy, using a backup" state: the switch to LocationIQ is silent (6号 confirmed 2026-11-03).

**Address box (filled by "Use this spot", editable)**
- **Label:** Address the borrower gets
- **Helper:** You can add details, like the door or a landmark. Only the borrower you approve sees it.
- **Hint after Use this spot fills in a street (the lookup is street-level, about 110 m):** Add the house number or door if it helps.
- **Error, empty on save (existing; the server also refuses a missing spot):** Please add a meeting address.
- **Hint when the typed address may not match the pin (6号 confirms if used):** Make sure this address matches the pin.

**Wider area (existing)**
- **Checkbox:** Show a wider area instead (about 5 km)  (Replaced in map batch phase 2: 42.3.)
- **Shown when the wider area was switched on automatically (no neighbourhood or town name found):** We couldn't find a neighbourhood name here, so others see a wider area (about 5 km).  (Replaced in map batch phase 2: 42.3.)
- **Edit form, the spot moved while the box is still ticked (it is not unticked automatically, so the public area never gets more precise without the lender choosing it; 2026-11-03):** The wider area (about 5 km) is still on. Untick it if you want a smaller one.
- **Static line under the checkbox:** Others can see the areas of all your listings on your profile.  (Replaced in map batch phase 2 by "Anyone can see the area names of your listings on your profile.": 42.6 B.)

**Use my current location** (outline button with the LocateFixed icon; it only centres the map)
- **Button (existing):** Use my current location
- **While locating (status, existing):** Finding your location…
- **Position rough (over 300 m), the map still centres on the area:** Your location is rough here, so the map shows the area around you. Move it to the exact spot.
- **Permission refused (existing):** Location is off for this site. Type the address instead, or turn location on (see below).
- **Position unavailable (existing):** Your device couldn't find your location. Type the address instead.
- **Timed out (existing):** Finding your location took too long. Try again, or type the address.
  ("Type the address" in these three still fits: the search box is where you type.)
- **Retry button (existing):** Try again

**How to turn location back on** (shown with the "Permission refused" lines, here and on the map; one line per platform)
- **iPhone and iPad (Safari; changed 2026-11-03, adds the per-site setting, since Safari asks again on most visits unless the site is set to Allow):** On iPhone or iPad: open Settings, then Apps, then Safari, then Location, and choose Ask or Allow. Also make sure Location Services (in Privacy & Security) is on for Safari Websites. Then reload this page and try again.
  (Replaces "On iPhone or iPad: open Settings, then Privacy & Security, then Location Services, and make sure it's on for Safari Websites. Then reload this page and try again." 6号 updates the three call sites: area-map.tsx, sortable-grid.tsx and listing/address-field.tsx.)
- **Chrome (Android and computers):** In Chrome: tap the icon next to the web address, open Permissions (or Site settings), and allow Location. Then try again.
(TO CONFIRM on real devices before launch: the menu names on current iOS and Chrome; 6号 checks them in the browser test.)

**Address service credit** (plain text near the search box and map; no logo; changed 2026-11-03)
- Data © <osm>OpenStreetMap</osm> contributors, ODbL 1.0. Search by <liq>LocationIQ.com</liq>
  (The same string as the place-data credit in 37.3, so there is one credit everywhere. "OpenStreetMap" links to openstreetmap.org/copyright: OSMF's Attribution Guidelines require apps that use a geocoder built on OpenStreetMap data to credit OpenStreetMap. LocationIQ stays as the backup, and its free plan asks for "a prominent link back to us on your website or app" without an exception for backup use, so the link stays. A separate Nominatim credit is not required. Retires "Search by <link>LocationIQ.com</link>".)

**Page intro on /lending/new** (app/[locale]/lending/new/page.tsx:25, changed; replaces "...the condition it's in, and your area."): Got gear you're happy to lend? Add it here. It takes a couple of minutes: a title, a few photos, the condition it's in, and a meeting place.

### 37.2 My listings and the edit form

- **Badge on a listing with no meeting place yet:** Add a meeting place
- The edit form asks for a meeting address on the next save, with the same field and errors as 37.1 ("Please add a meeting address.").

### 37.3 Item cards and the item page

- **Item card:** the area name next to the MapPin icon, with no prefix ({area} only). It replaces "Pickup: {city}".
- **Item card and item page, listing without a meeting place:** Meeting area not set yet
- **Item page, area block:**
  - Meeting area: {area}
  - Within about 1.5 km  (fine area)  /  Within about 7 km  (wider area)
  - The lender shares the exact address after approving your request.

- **Data credit under the Meeting area block** (plain text, no logo; "OpenStreetMap" links to openstreetmap.org/copyright, "LocationIQ.com" to https://locationiq.com/?ref=link-back): Data © <osm>OpenStreetMap</osm> contributors, ODbL 1.0. Search by <liq>LocationIQ.com</liq>
  ("OpenStreetMap" links to openstreetmap.org/copyright, "LocationIQ.com" to https://locationiq.com/?ref=link-back. The first sentence is the credit on https://locationiq.com/attribution, checked 2026-11-02. Replaces the earlier draft "Place data © <osm>OpenStreetMap</osm> contributors, search by <liq>LocationIQ</liq>". Stored results keep the data-source credit (OpenStreetMap, ODbL). The same line goes under the meeting-place card in 37.5. Changed 2026-11-02 when the user switched the address service from Geoapify to LocationIQ. Apple Maps Server API was ruled out earlier because its terms forbid storing or publicly showing results.)

### 37.4 Request and approve

- **Request form (borrower):** Meeting area: {area}. You get the exact address when {lender} approves.
- **Approve dialog (lender):** Approving shares your meeting address with {name}: {address}
- **Approve dialog, no meeting place set (approval still works):** You haven't set a meeting place yet. You can agree one in messages.

### 37.5 Loan thread (messages)

Shown only while the loan is approved or handed off.
- **Card heading:** Meeting place
- **Button:** Copy address
- **After copying (status):** Address copied
- **If copying fails:** Couldn't copy. Select the address and copy it yourself.
- **Lender only, when the listing's address changed after approval:** Share updated address
- **After sharing (status):** Updated address shared
- **Lender only, approved or handed off, no meeting place shared yet but the listing has a meeting address (F15, 2026-11-03):** Share meeting address
  (Shown with the "No meeting place set yet. Agree one here." notice. Shares the listing's current meeting address, like Share updated address.)
- **After sharing it (status):** Meeting address shared
  (On failure, the existing save error.)
- **No meeting place while approved or handed off:** No meeting place set yet. Agree one here.
- **Under the address on the card:** the data credit from 37.3 (same string).
- **Line under the message box:** No need to type the address here: messages stay after the loan.

### 37.6 Home map

Replaces the city map strings in section 28.1 (see 37.8).
- **Map region label (screen readers):** Map of items, approximate areas
- **Line above the map:** Areas are approximate (about 1.5 km). The List tab shows the same items.
- **Skip link (visible on focus):** Skip the map
- **Where the skip link lands (screen-reader text after the map):** End of map
- **Overlay, filters on and nothing matches:** Nothing matches yet
- **Button in that overlay:** Clear filters
- **Overlay, no items at all:** No items on the map yet.  (existing)
- **Cap notice (plural: one / other):**
  - one: Showing the newest {count} item
  - other: Showing the newest {count} items
- **Popover for one area at full zoom:**
  - Heading: Items in this area
  - After the first 20 links (plural: one / other): one: and {count} more / other: and {count} more
- **Load failure (existing):** The map could not load. Use the list instead.

**Near me** (icon button over the map, LocateFixed)
- **Your position on both maps (dot; shown by itself once you said yes to location on this site in this tab, including to the home page's question, or when the browser reports it as already allowed; otherwise after Near me or "Use my current location"):** Your location  (the legend for the dot)
- **Button label (screen readers and tooltip):** Near me
- **While locating (status):** Finding your location…  (same string as 37.1)
- **Permission refused:** Location is off for this site, so Near me can't work. You can still move the map yourself.  (plus the help lines from 37.1)
- **Position unavailable:** Your device couldn't find your location.
- **Timed out:** Finding your location took too long.  (with "Try again", existing)

**Search this area**
- **Button (after the map was moved by hand):** Search this area
- **Button to clear it, same place:** Show all areas
- **Error when the visible map crosses the date line (180° meridian; the area can't be searched):** This view crosses the date line, so it can't be searched. Move the map a little and try again.
- **Count line above the list (read out when it changes; plural: one / other):**
  - one: {count} item in this map area
  - other: {count} items in this map area

**Sort** (toggle group above the list)
- **Group name (screen readers):** Sort items
- **Options:** Newest / Nearest
- How Nearest works (1号, 2026-11-02): it is never disabled. It sorts the items already in the list by the distance from your position to each item's public area: with no map area chosen, the newest 60 that match; after "Search this area", every item in that area (up to 1000). Items without an area go last, with no distance. When a position is known (from the home page's question, Near me or an earlier tap), each new list of results opens on Nearest; a list already on screen is not re-sorted, and an explicit Newest or Nearest tap is kept for the rest of the tab. A tap on Nearest asks for location only when no position is known; the position stays in browser memory only (2026-11-03).
- **Read out after Nearest finishes sorting (screen readers; the hint below may follow it):** Sorted by distance.
- **Hint, only when the list is cut off and no map area is chosen (plural: one / other; {count} is how many were sorted, 60 today):**
  - one: Sorted the newest {count} item. To sort everything in one spot, move the map there and tap Search this area.
  - other: Sorted the newest {count} items. To sort everything in one spot, move the map there and tap Search this area.
  (Replaces the design's "Choose a map area to sort more".)
- **Location refused (the list stays on Newest; shown with the help lines from 37.1):** Location is off for this site, so Nearest can't sort by distance.
- **Position unavailable or timed out (the list stays on Newest):** We couldn't find your location, so the list stays on Newest. Try again in a moment.
- **While locating (status):** Finding your location…  (same string as 37.1)
- **Distance badge on a card (the code formats {distance} in the page language, e.g. "2 km"):** About {distance} away
- **Distance badge, wider-area item (about 7 km):** About {distance} away (rough area)
- **Distance badge, under 1 km:** retired 2026-11-03 (spec P8): a public area can sit about 1.5 km from the meeting place, so "Under 1 km away" claimed more precision than there is. "About {distance} away", with a 1 km minimum, covers it.
- Items without an area show no badge.

**Cooperative gestures** (MapLibre 6.13 `locale` ids; shown over the map when someone scrolls or drags it with one finger)
- CooperativeGesturesHandler.WindowsHelpText: Use Ctrl + scroll to zoom the map
- CooperativeGesturesHandler.MacHelpText: Use ⌘ + scroll to zoom the map
- CooperativeGesturesHandler.MobileHelpText: Use two fingers to move the map

### 37.7 Changes elsewhere

- **Sections 31.2 and 31.3, search field and chips (with batch G; 1号's URL rules, 2026-11-02):** a search and every chip keep the List / Map view and the map area chosen with "Search this area". A search also keeps the category, Free and Ready to borrow. The Free and Ready to borrow chips still drop the search words and the category, as today. Old ?area= links are ignored. The map always shows the whole selection; the map area narrows only the list, so you can move the map and tap "Search this area" again. When G lands, replace the 31.2 sentence "A new search keeps the current category and drops the city and Free / Ready to borrow. It always opens the List view, because the map is not filtered by search words (a search on the Map would look as if nothing happened)." with: "A new search keeps the List or Map view, the map area, the category, and Free / Ready to borrow." and the 31.3 city-view sentence with: "Old ?area= links are ignored."
- **Changelog entry formerly dated 2026-10-24, now 2026-11-04** (content/changelog.ts; not published yet, part of batch G, so it is rewritten): replace "Browse has a map that shows how many items each city has, and when you list gear you pick your city from a list." with the final text: There's a map of the items, and when you list gear you add a meeting place. Others only see the rough area. (1号 applies it on release day, together with the release entry below.)
- **Release changelog entry (batch G and everything since: the street-level meeting spot, the phone listing steps and their Back motion, home location; final 2026-11-03, translations in section 37.7 of the 11 copy docs; replaces the G-only draft):** newest first.
  - **Date:** 2026-11-04  (the release day in UTC, as YYYY-MM-DD in content/changelog.ts; owner decision 2026-11-03. To move it, change it there and here, with the two groups below it in section 26.)
  - **Heading:** Meeting places, a map and items near you
  - Every listing now has a meeting place. Move the map under the pin, tap Use this spot, then add the house number if it helps. Others see only a rough area until you approve their request.
  - The map shows items by rough area. If you allow location, it opens on your area, and a new Near you row on the home page shows items close by.
  - The home page now asks for your location when it opens. Say no and everything else still works. Your location stays on your device.
  - When your location is known, lists of results open sorted by Nearest, and each card shows about how far away it is.
  - On a phone, listing an item now goes one question at a time, with a check of everything at the end. Tap Back or swipe back to change an answer.
  - You can cancel your own request until the item is handed over.
  (Changed 2026-11-03 when the owner decided to release G with everything since. Facts: the fixed-pin picker, Use this spot and the house-number hint (37.1); a public area only before approval (37.3, 37.4); the home map and Near you, within 50 km and up to 12 (37.6, privacy page); the ask on open, after the welcome screens (privacy page); Nearest as the default when a position is known and the outline distance badge (37.6; the badge shows only on cards ordered by distance, so the bullet says "lists of results"); the phone steps, overview and swipe-back (section 38); Cancel request (section 29, batch G, F27). "Your location stays on your device": the position stays in the tab's memory and is never sent to us; the map tile service still sees the area shown, as the privacy page says. Replaces the G draft "Meeting places and a map" with the bullets "Every listing now has a meeting place. Others see only a rough area until you approve their request.", "The map shows items by area. If you allow location, the map opens on your area and the home page shows items near you. Your location stays on your device.", "On a phone, listing an item now goes one question at a time." and the cancel bullet, which stays as it was. Changelog bullets are one msg() each. Not in content/changelog.ts yet: 1号 lands it.)
- **Profile "City (optional)"** is unchanged.

### 37.8 Retired strings (remove from the code and the 11 dictionaries when batch G lands)

- City picker: "City" (as the listing field), "Choose your city", "Search for a city", "No cities found. Try another spelling.", "{city}, {region}, {country}", "{city}, {country}", "We only store the city you choose, never your street address.", "Please choose a city.", "My city is not listed", "Your city", "It will show on your listing but not on the map."
- Map: "Map of cities with available items", "The map shows cities, not addresses. Each circle counts the items shared in that city.", "Items by area", "{area}: {count} items", "{area}: the newest {shown} of {count} items", "No items in this area yet."
- Credits: "City data from <geonames>GeoNames</geonames>, licensed under <license>CC BY 4.0</license>."
- Item page: "Pickup: {city}"
- Address field, retired with the map picker (2026-11-02; remove from the code and the 11 dictionaries when 6号's C2 lands): "Pin placed at {label}", "Check the pin, then publish again.", "Check that this is the right address.", "Your location is too rough here. Type the address instead.", and the never-built preview label "Preview of what others see".
- Listing form: the section 4 helper "Pick a city or general area. Don't put your exact address in the listing." (no longer shown) and the old /lending/new intro ending "...and your area."
- Retired with the switch to browser-side Nominatim (2026-11-03): "Start typing an address", "Address suggestions", "Search by <link>LocationIQ.com</link>". The proposed "Search is slow right now. Trying again another way…" was not needed and never added.
- Geoapify credits, retired when the address service switched to LocationIQ (2026-11-02): "Powered by <link>Geoapify</link>" and "Place data © <osm>OpenStreetMap</osm> contributors, powered by <geoapify>Geoapify</geoapify>".
- Also retired (6号, 2026-11-02): "Use the List tab for a text version." (the line above the map says the same).
- Distance badge "Under 1 km away" (2026-11-03, spec P8; 6号 drops the km < 1 branch in distance-badge.tsx). The old iPhone help line is replaced, not retired (see 37.1).
("Profile city" strings stay.)

### 37.9 Privacy page (batch G)

Applied 2026-11-02 to section 15 above, docs/legal-drafts/en/privacy.md and content/legal/en/privacy.md. Every new or changed block carries [NEEDS REVIEW] with its source in the code or SQL; the Geoapify facts carry [TO CONFIRM] until someone checks them against Geoapify's privacy policy and terms. The rewritten statements: the Listings bullet (meeting address and coordinates), "Your exact address should not be put in listings" (now advice to keep addresses out of titles and descriptions), the four "What we store about location" bullets (city list, "We do not ask for a street address", "we never ask your browser for your location", "It never shows a pin for a single item"), the new "Your device location" block, the Maps bullets (when tiles load; what the map shows; "Search this area"), the Credits (GeoNames out, Geoapify in), "How we use it", the new Geoapify paragraph in "Sharing", the new "Meeting addresses" paragraph in "Keeping and deleting data", and "Your choices". The 2026-11-02 network check has to be repeated on the G build (4号, R4).
Updated 2026-11-02 for the map picker: the stored point is the spot the lender confirms on the map (it can be their current position), and Geoapify receives that spot once plus typed searches; changed blocks carry a new [NEEDS REVIEW]. These two page files must ship only with batch G: until then they describe things the live site does not do yet.
Updated 2026-11-02 for the switch to LocationIQ (user decision): the processor paragraph in "Sharing" now names LocationIQ (Unwired Labs, India), with what it receives, its privacy-policy facts as [TO CONFIRM] and the storage right from its terms as [NEEDS REVIEW]; the Geoapify facts (EU data centres, 24-hour logs, company and country) are removed; the Credits say "Address search by LocationIQ.com".
Updated 2026-11-03 for browser-side Nominatim (owner decision): the "Sharing" paragraph now says the browser contacts the OpenStreetMap Foundation's Nominatim (through Fastly, which sees the IP address, browser and referring site) only on Search and "Use this spot", with the spot rounded to about 110 m; cites the OSMF privacy policy and usage policy; LocationIQ is the server-side backup; the "Use my current location" bullet and the Credits changed to match.
Updated 2026-11-03 after 4号's R4 (the page against the code and a network check of the G build): added the area-name lookup on Next, Done, Publish or Save and the browser's language setting to the Nominatim paragraph; LocationIQ is also used when Nominatim finds no area name; the 24-hour server cache and the tab-only browser cache replace their [TO CONFIRM]; when tiles load on the listing form (computer: when the form opens; phone: at the meeting-place step); the /{language}/results/ analytics path; the two lookup entries in local storage; photos removed from a listing; the lookup counters (the day of the lookup and the next day, removed at the next backup lookup, coordinator's decision instead of a cleanup job); 4号's optional wording ("From the spot you confirm", "to within a couple of kilometres", "our site's address (not the page)", the exact spot going to our server). Stale notes updated: supabase/23 is applied; rounding and triggers checked; no map-host cookies seen; tiles.openfreemap.org is behind Cloudflare, whose retention stays [TO CONFIRM].
Updated 2026-11-03 (1号's code check): the "Use my current location" bullet no longer says the rounded spot is sent "once"; it goes to the address service and, if that is unavailable or switched off, through our server to the backup service. Mirrored in the 11 translations.
Updated 2026-11-03 (4号's check, N1 and N2): the rounded spot is now "about 110 m or less" in the "Use my current location" bullet and in the Nominatim paragraph (3 decimal places are about 110 m north to south and less east to west); the same bullet now says the spot is stored when the listing is published or saved, not when "Use this spot" is tapped. Mirrored in the 11 translations; the NEEDS REVIEW notes are unchanged.
Updated 2026-11-03 for the home location change (owner decisions D1, D3 and D5; spec at the coordinator's home-location-spec.md): the home page now asks for location when it opens, after it has loaded and not over the welcome screens, and stops asking on this device after a no or an unanswered ask (the pa:location-ask entry, added to the local-storage list; best effort, Safari may clear it). Rewritten: the "Your device location" bullets (no more "never when a page loads"; the dot and the position kept in the tab's memory; the home map opening on the area rounded to about 11 km; the listing form's map opening zoomed out on the current area, with a zoom-in needed before "Use this spot"; Near you and Nearest as the default, worked out in the browser, and the photos and pages of the listings shown as a hint at the rough area), the listing bullet in "What we store about location", the "Search this area" bullet (page addresses with the map edges reach the hosting and database providers), "How we use it" and "Your choices" (how to be asked again). The date is now 2026-11-03. New [NEEDS REVIEW] marks: 3 (home page asking, Near you and the photos hint, hosting logs). Mirrored in the 11 translations.
Updated 2026-11-03 (4号's verification; code read by 5号 in components/my-position.ts and the three button call sites): the "Your device location" bullet no longer says the three buttons "always ask your browser". Near me and "Use my current location" ask the browser; Nearest asks only when no position is known in the tab, otherwise it uses the known one; a tap while an earlier question (such as the home page's) is still waiting waits for that answer instead of asking again. The bullet's NEEDS REVIEW note now records this check. Mirrored in the 11 translations.

## 38. Step-by-step listing form on phones (batch G, 2026-11-02)

User decision 2026-11-02: on phones, listing an item is one question per screen, with Next and Back, photos first and an overview at the end. Swipe-back goes to the previous step. Editing a listing opens on the overview, where each section has an Edit button; a step opened from there shows Done instead of Next. From the md breakpoint up, the one-page form stays. Reused as they are (existing): Next, Back, Edit, Skip, Save changes, Publish listing, and the field names (Photos, Title, Category, Condition, Description, Free or fee, Damage price, Meeting address, Safety, Visibility). The map-picker strings for step 8 come from 6号 and go in section 37.1.

### 38.1 General

- **Progress (above the question; read out on each step):** Step {n} of {total}
- **Button on a step opened from the overview (edit mode):** Done
- **Overview title:** Check your listing
- **Overview line, new listing:** Check everything, then publish.
- **Overview line, editing a listing:** Check everything, then save your changes.
- **Empty optional answer on the overview (for example no description):** Not added
- **Edit button, screen-reader name (the visible text stays "Edit", existing):** Edit {section}
  ({section} is the field name from the list above, e.g. "Edit Photos"; the visible word is part of the name, WCAG 2.5.3.)

### 38.2 One question per step

1. **Photos:** Add a few photos
2. **Title:** What are you lending?
3. **Category:** Which category fits best?
4. **Condition:** What shape is it in?
5. **Description (optional; Skip, existing):** Anything borrowers should know?
6. **Free or fee (amount and period on the same step):** Free, or a small fee?
7. **Damage price (with "No charge if damaged", existing):** If this gets damaged or lost, what should the borrower pay?  (existing)
8. **Meeting place (map picker):** Where will you hand it over?
9. **Overview:** see 38.1. It lists every answer with Edit, then the safety checkbox, the visibility choice when editing, and Publish listing or Save changes (all existing).

(The field helpers and errors stay as they are on the one-page form; each shows on its own step.)

### 38.3 Photo step: previews (1号's placeholders, reviewed 2026-11-02)

- **Badge on the first photo:** Cover
- **Button on the other photos:** Make cover
- **Its screen-reader name:** Make cover, photo {n}
  (Changed from the placeholder "Make photo {n} the cover": the visible words "Make cover" must appear in the name in the same order, WCAG 2.5.3. {n} counts from 1.)
- **Read out after Make cover (polite status):** Photo {n} is now the cover
  (Which number {n} means, before or after the move, is 1号's call; it should match what the person just tapped.)
- **Remove button, screen-reader name (existing):** Remove photo {n}
- **Per-photo state while it is re-saved in the browser:** Preparing…
- **Per-photo state while it uploads:** Uploading…
- **Per-photo error (with the existing "Try again"):** Couldn't prepare this photo.
- **Next tapped before every photo is ready:** Photos are still being prepared. One moment.
- **Button that adds to the chosen photos:** Add more photos
  ("Choose photos" and "Change photos" stay, section 23. The note there that "Add more photos" would not be accurate no longer applies once this button adds to the set instead of replacing it.)

## 39. Messages for everyone, with loan cards (messages batch, 2026-11-05)

Source: docs/messages-plan.md (the coordinator's plan), with the OWNER ANSWERS O1-O6 and round 2, REVIEW ROUND 1 and the F2(2) refinement. Nothing here is in the code yet. 1号 and 6号 add the strings with `msg()`, then 1号 runs `bun run i18n:extract`. Every string is new unless marked "existing" (already in the code and the dictionaries: reuse it as it is). Status: final English, 2026-11-05. Not translated yet; translation starts when the coordinator says so.

Rules for this section:
- **Words.** The screens say "chat"; "conversation" is used only on the privacy page (code names such as routes, tables and types don't change). The lender's button is "Approve" and the card locks as "Approved" (not "Accept"). The borrower cancels with "Cancel request" (F27, section 29.1), before and after approval; "Withdraw" never shows. "handoff" is one word for the noun; "hand over" and "handed off" stay for the verb (section 29.2).
- **Placeholders** (never translated): {name} is the other person's display name (the code isolates it with `<bdi>`); {item} and {title} are the item title stored on the card; {date} is a date and time formatted by the code with the time zone abbreviation, as in section 30.4; {time} is a local time, with the date added by the code when it isn't today; {amount} and {price} are formatted prices; {count} and {max} are numbers formatted by the code; {text} is message text; {left} is a countdown formatted by the code (section 10); {area} and {address} come from data.
- **Plurals:** strings marked (plural: one / other) use the CLDR plural forms of each language.
- **Context keys** are written "context::text", like "body header short::List" (section 36). The visible text is the part after "::".
- **Ellipsis:** "…" (one character), as the code already uses in "Sending…" and "Finding your location…". (Section 17.10's "three plain dots" note is out of date.)
- **Deleted accounts:** "Deleted account" (existing) replaces a name. Sentences that would read badly with it have their own deleted-account form below.
- **Checked:** no string mentions Discord, read status, typing or being online; none promises that anyone will answer, hand over or return on time; none says the site takes or holds payment.

### 39.1 Messages list (/messages)

- **Page title, browser tab, bottom-bar tab, header link:** Messages  (existing)
- **Intro under the title:** Chat with anyone on the site. Every step of a loan shows up as a card in your chat.
- **Empty state:** No chats yet.
- **Empty state, second line:** Say hi from someone's profile, or ask to borrow something.
- **Desktop, right pane when no chat is open:** Pick a chat
- **Badge on a row when you have something to answer:** Your move
- **Unread count on a row, screen-reader name (plural: one / other):**
  - one: {count} unread
  - other: {count} unread
  (Counts texts and cards from the other person (O5), so it doesn't say "messages". The visible number is hidden from screen readers. Replaces the 33.1 draft "{count} unread message(s)". Until 2026-11-05 it was also the name of the Messages tab and header link badge; see the next entry.)
- **Badge on the Messages tab (phone bottom bar) and the Messages header link (desktop), screen-reader name (plural: one / other; owner round 4, 2026-11-05):**
  - one: {count} chat needs your attention
  - other: {count} chats need your attention
  (The badge is now red and counts chats, not unread items: a chat counts once when it has anything unread or shows "Your move". The visible number is hidden from screen readers and shows "9+" above 9 (next entry); screen readers hear the real count after the link name, on both the desktop header link and the phone tab: "Messages, 3 chats need your attention" (coordinator's decision 2026-11-05: the name first everywhere; 6号 changed the phone tab to match and tested both). No badge at 0. "Needs your attention" covers both cases, something to read and something to answer, so it doesn't say "unread" or "Your move".)
- **Visible badge above 9:** {count}+  (shown as "9+"; a string because some languages put the plus sign elsewhere; moved here from 33.1)
- **Preview line, your own last text:** You: {text}
- **Preview line, you blocked the person:** You blocked {name}
- **Preview line when the newest item is an open card:**
  - Request: {item}
  - Return time: {item}
  - Approved: {item}
  - Out on loan: {item}
  - Return check: {item}
  - Your turn: {item}  (the queue offer, as the person in line sees it)
  - Queue offer: {item}  (the same card, as the item's owner sees it)
  - New meeting address: {item}
- **Preview line when the newest item is a locked card:** {outcome}: {item}
  ({outcome} is the outcome label from 39.13 without the time, for example "Declined: Tent". Key "chat preview::{outcome}: {item}".)
- **Preview line for a chat with nothing in it yet** (started by a queue join, D16): Nothing here yet
  (Only needed if the list shows such chats. 4号's test list says `my_conversations` lists only chats with something in them; then 1号 drops this string.)
- **Button under the list, loads the next page:** Show more
- **Time of the last activity:** formatted by the code; no string.
- **A row whose other member deleted their account:** the name is "Deleted account" (existing).

### 39.2 The chat

- **Browser tab title, and the hidden heading of the message log (screen readers):** Chat with {name}
- **Start of the chat** (shown once the oldest item is loaded): This is the start of your chat with {name}.
- **Safety lines under it** (existing, moved from the top of the old thread, 17.6):
  - The other person can't see your email address. Keep chat on the site.
  - Don't share passwords, payment details, or ID numbers in messages.
  - Meet somewhere public if you can.
- **New safety line, after those three:** Nobody from Lanaut will ask for your password or a payment here. The site takes no payments.
  (Matches the staff line in the Discord scam warning, section 20.6.)
- **Day dividers:** Today / Yesterday  (other days: a date formatted by the code)
- **Time on the first row of a group, when it was yesterday:** Yesterday {time}  (today: the time alone; older: a date and time formatted by the code; 6号's components/messages/time.tsx)
- **Divider before the first unread item, and the count shown with "Back to newest" (plural: one / other):**
  - one: {count} new
  - other: {count} new
  (Cards count too, so it doesn't say "messages". 6号: a divider starts a new group, M3.)
- **Button while you are scrolled up:** Back to newest
- **Button at the top of a long chat:** Show earlier messages
- **Skip link at the start of the log (visible on focus):** Skip to message box
- **Open-loans strip under the bar, its name for screen readers:** Open loans
- **Stage word on each chip of the strip and in each card's header** (context keys "loan stage::…"): Request / Return time / Approved / Out on loan / Return check / Your turn / Queue offer / Meeting address
  ("loan stage::Approved" is kept apart from the status badge "Approved", which already exists.)
- **Name and time read before each grouped row (screen readers only):** {name}, {time}
  (Key "message group::{name}, {time}". Word order may change.)
- **A text whose sender deleted their account:** [message removed]
  (Shown muted, under the name "Deleted account" (existing). The code never shows the stored text (6号 S12 c). Section 17.9 had this label as copy; it is now a key, so it is translated.)
- **Live announcements:** "New message from {name}" (from 33.1) for the other person's text; for their cards, the sentences in 39.14. Your own actions are not announced.

### 39.3 Message actions (a text row)

- **The row's toolbar (hover, keyboard focus, or a tap on touch), its name for screen readers:** More actions for this message
- **Copy text**
- **After copying (status):** Text copied
- **If copying fails:** Couldn't copy. Select the text and copy it yourself.
- **Report message**  (only on other people's messages; never on cards, your own messages or a deleted account's)

### 39.4 Composer

- **Label and placeholder:** Message {name}
  (Key "composer placeholder::Message {name}", kept apart from the profile button "Message {name}" (39.5): some languages, such as ja, ko and ru, need a different form here.)
- **Send button, accessible name (icon only):** Send  (existing)
- **Your message while it is sending:** Sending…  (existing)
- **If it didn't go through (under the message):** Not sent.  (with "Try again", existing)
- **Character count, shown only above 1,800 characters:** {count} / {max}
  (Both numbers formatted by the code; {max} is 2,000.)
- **Empty message (existing):** Please write a message first.
- **Too long (existing):** Messages can be up to 2,000 characters.
- **Sending too fast** (`message_rate_limited`: 30 texts a minute, plus a loose cap of 300 an hour; owner round 2): You're sending messages fast. Wait a bit, then try again.
  (One string for both limits: the code gets the same error for each and can't tell them apart, so it names no time window. "Wait a minute", accepted in review round 1, would be wrong for the hourly cap. Replaces "You've sent a lot of messages in the last hour. Please wait a bit and try again.")
- **Line under the composer while a loan in this chat is approved or out (existing, 37.5):** No need to type the address here: messages stay after the loan.
- **Other send failures (existing):** Couldn't send your message. Please try again.

**The composer is replaced by a notice when you can't send:**
- **You blocked them:** You blocked {name}.  (with an Unblock button, 39.6)
- **They blocked you** (neutral; it doesn't say why): You can't send messages in this chat.
- **The other account was deleted (existing, 17.9):** The other person deleted their account, so new messages can't be sent.
- **Not confirmed 18 or older** (only accounts made outside the sign-up form, D33): Confirm you're 18 or older to send messages.
  - With the existing checkbox "I'm 18 or older." and a button: Confirm
  - After confirming (status): Thanks. You can send messages now.
  - If it fails (existing): Something went wrong. Please try again.
  (Needs a small action that sets `profiles.over_18_confirmed`, as `requestItem` does in components/borrowing/actions.ts:82-86. 1号's call; without it, the notice has no way out.)

**New chat page (/messages/with/{id}), before the first message:**
- **Blocked either way** (neutral): You can't send messages to {name}.
- **Daily limit on new chats reached** (`conversation_cap_reached`; plural: one / other):
  - one: You've started {count} new chat in the last 24 hours. Keep going in a chat you already have, or try again later.
  - other: You've started {count} new chats in the last 24 hours. Keep going in a chat you already have, or try again later.
  ({count} is the limit, 20 today, from the mirror constant in lib/domain.ts. The limit runs over the last 24 hours, not a calendar day.)
- **Not confirmed 18 or older:** the notice above.

### 39.5 Profile, menus and links to Messages

- **Button on someone else's profile** (BodyHeaderButton, MessageSquare icon; docks in the phone bar): Message {name}
  - **Short label when docked:** Message  (key "body header short::Message", kept apart from the existing "Message")
- **Menu button next to it (not docked), accessible name:** More actions for {name}
- **Items in that menu and in the chat header's menu:** View profile (chat header only) / Report {name} / Block {name} / Unblock {name}
  (Report moves into this menu on profiles, so it no longer docks; section 36.)
- **Item page, the borrower's own request box** (replaces the "Message" link): Open in Messages
- **Lending page, Ready to hand over** (replaces "Open the request"): Open in Messages
- **Lending page, Out on loan** (the return check moves to the card): Check it in Messages
- **My queue, on an offer:** Open in Messages
- **Me page, one link to Messages, shown only when something needs you** (replaces the two 30.6 lines; plural: one / other):
  - one: Your move in {count} chat
  - other: Your move in {count} chats

### 39.6 Block and unblock

- **Confirm title:** Block {name}?
- **Confirm body** (a short list; every line always shows):
  - Neither of you can message the other, ask to borrow the other's things or join the other's queues.
  - Open requests between you close, and your places in each other's queues end.
  - If you're lending them something that isn't handed over yet, that loan is cancelled and your meeting address stops showing.
  - Loans you're borrowing, and anything already handed over, keep working through their cards. For an item of yours they already have, they still see your meeting address until it's back.
  - They aren't told, but they may notice. They can still read your past messages and report you.
- **Extra line, one per loan, only when you are the lender and the borrower can still undo a handoff you marked** (less than 24 hours ago, no return mark yet, their one undo not used; F2(2) refinement): You marked {item} as handed off less than 24 hours ago. If {name} says they didn't get it, the loan is cancelled and the listing is taken down until you relist it. The handoff stays on record, so you can still report it.
  (Changed 2026-11-05, owner's round-3 answer: after that undo the item is taken down until the lender relists it, instead of going to the next person in the queue. Was "...the loan is cancelled. The handoff stays on record, so you can still report it." "Taken down" and "relist" are the words the site uses for hiding a listing, see 29.2.)
- **Buttons:** Block / Go back (existing)
- **After blocking (status):** {name} is blocked.
- **Unblock confirm title:** Unblock {name}?
- **Unblock confirm body:** You can message each other again, and ask to borrow each other's things. Closed requests, cancelled loans and ended queue places don't come back.
- **Buttons:** Unblock / Go back (existing)
- **After unblocking (status):** {name} is unblocked.
- **Errors:**
  - Too many blocks (`block_limit`, 1000): You've blocked a lot of members. Unblock someone in Account settings first.
    (Changed 2026-11-05 with the rename to Account settings, section 40. Was "...Unblock someone in Settings first.")
  - Couldn't block {name}. Please try again.
  - Couldn't unblock {name}. Please try again.
  - `block_self` (safety net; the screens never offer it): You can't block yourself.

**Account settings: Blocked members** (a new section)
- **Heading:** Blocked members
- **Description:** People you block can't message you or ask to borrow your things. You can unblock them here.
- **Empty:** You haven't blocked anyone.
- **Line under each name:** Blocked {date}
- **Button on each row:** Unblock  (its accessible name is "Unblock {name}", the same string as in the menu)

### 39.7 Report

- **Dialog title when reporting a message:** Report this message
  (The rest of the dialog is section 9 as it is: reasons, details, confirm, fine print.)
- **Line in that dialog:** A copy of this message is kept with your report.
- **Checkbox in the report dialog** (message and person reports; unticked): Also block {name}
- **Report {name}** (menu item) opens the existing "Report this user" dialog.
- **After sending with Also block ticked:** Report sent, and {name} is blocked.
- **Report sent, but the block failed:** Report sent, but we couldn't block {name}. Please try blocking again.
- **The same message reported again while your first report is open (existing, reused; also for a person):** You've already reported this. Thanks, we'll take a look.
  (Section 29.1's note "one open report per person and target" changes with supabase/26: one open report per message, and one per person for reports without a message.)
- **Unchanged (existing):** Report sent. Thanks for helping keep Lanaut friendly. / Couldn't send your report. Please try again. / You've sent a lot of reports today. Please try again tomorrow.

### 39.8 Request card

The lender answers; the borrower waits and can cancel.
- **Title, lender (existing):** {name} wants to borrow {item}.
- **Title, borrower:** You asked to borrow {item}.
- **Title, the borrower's account was deleted (existing):** A deleted account wants to borrow {item}.
- **Damage line, lender:** Damage price: {amount}. The borrower agreed to it.
- **Damage line, borrower:** Damage price: {amount}. You agreed to it.
- **Damage line, no charge (existing):** No charge if damaged
- **Request time (existing):** Requested {date}
- **Public area (existing, 37.3):** Meeting area: {area}
- **Buttons, lender:** Approve / Decline  (existing)
- **Button, borrower:** Cancel request  (existing, F27)
- **Borrower waits:** Waiting for {name} to answer.
- **Shown instead of a working Approve (Decline stays):**
  - This item is out with someone else right now.
  - This item was taken down.
- **Approve sheet (all existing, 30.4a and 37.4):** Approve this request? / Propose a return time. The borrower can accept it or suggest another one in the messages. / the "Return by" field / Approving shares your meeting address with {name}: {address} / You haven't set a meeting place yet. You can agree one in messages. / Approve / Go back
  (The plan's draft title "Lend {item} to {name}?" is not used: the live title stays, so there is nothing new to translate.)
- **Decline confirm (existing, 29.1):** Decline this request? / {name} will see that you said no. / Decline / Go back
- **Cancel confirm, borrower (existing, F27):** Cancel your request? / The lender will see that you cancelled it. / Go back / Cancel request

### 39.9 Return time card

- **Line, the other person proposed:** {name} proposed a return time for {item}: {date}.
- **Line, you proposed:** You proposed a return time for {item}: {date}.
- **Line, a deleted account proposed:** A deleted account proposed a return time for {item}: {date}.
  (These replace the plan's "{name} proposes bringing {item} back by {date}.", which had the lender bringing the item back.)
- **Buttons (existing, 30.4):** Accept this time (first agreement) / Accept the new time (a time is already agreed) / Suggest another time / Change your proposal
- **Waiting (existing):** Waiting for {name}.
- **The proposed time has passed** (existing; Accept is gone, Suggest stays): This proposed time has passed. Suggest another time.
- **Time picker (existing, 30.4b and 30.4f):** New return time / The agreed time stays until the other person accepts the new one. / Send proposal / Go back / Proposal sent. / Return time agreed.
- **Too many proposals** (`due_at_too_many_proposals`: 5 per person per loan in 24 hours): That's a lot of time changes for one loan. Talk it over in the chat, then try again later.
- **Other errors:** existing, 30.4e.

### 39.10 Approved card

- **Title:** Approved: {item}
- **Line, borrower:** Pick it up from {name}.
- **Line, lender:** Waiting for {name} to pick it up.
- **Return time line (existing, 30.4d):** Agreed return time: {date} / Proposed return time: {date} (not agreed yet) / Return time not agreed yet / The agreed return time has passed. Agree a new one before the handoff.
- **Meeting place block (existing, 37.5):** Meeting place / the address / Copy address / Address copied / Share updated address / Share meeting address / No meeting place set yet. Agree one here. / the data credit
- **Buttons, borrower:** I've got it (primary) / Cancel request (existing, F27)
- **Buttons, lender:** Mark as handed off / Cancel loan  (existing)
- **Tool, both, while no return-time card is open (existing):** Propose a return time
- **Disabled reasons (shown under the buttons):**
  - Only your own proposal stands (your handoff button): Waiting for {name} to accept your return time.
  - Only the other person's proposal stands (your handoff button): Accept {name}'s return time first.
  - No valid time (both handoff buttons; D2): Agree a return time first.
  - ~~The borrower's Cancel request after they undid a handoff (F4): After undoing the handoff, only {name} can cancel this loan.~~ UNUSED (2026-11-05): 1号 hides the button instead of disabling it, so this string is not added to the code and is not translated, unless 6号 asks for it.
- **"I've got it" confirm:**
  - Title: Got {item}?
  - Body: Only tap this once it's in your hands. You agree to bring it back by {date}.
  - Extra line when a newer time from the lender is still waiting: {name} also proposed a new time, {date}. You can accept it later.
  - Damage line: If it comes back damaged or lost, the damage price is {amount}.
  - Damage line, no charge (existing): The lender has set no charge if this comes back damaged or lost.
  - Buttons: I've got it / Not yet
  ({date} in the body is the time sent with the tap (handoffTime in lib/cards.ts): the agreed time, or the lender's proposal that the tap accepts. Two lines instead of the plan's one line with two dates, so no string carries two {date} placeholders.)
- **"Mark as handed off" confirm:**
  - Title (existing): Mark as handed off?
  - Body: Do this once {name} has the item. If they didn't get it, they can say so within 24 hours.
  - Line (existing): Agreed return time: {date}
  - Buttons: Mark as handed off / Go back  (existing)
  (Replaces the body "Do this once {name} has the item. When it comes back, check it under Out on loan.", because the check now happens on the card.)
- **"Cancel loan" confirm, lender (existing, 29.1):** Cancel this loan? / {name} will see that the loan was cancelled, and your item is free again. / Cancel loan / Go back
- **"Cancel request" confirm, borrower, after approval (existing, F27):** Cancel your request? / The lender already approved it. Cancelling frees the item for the next person. / Go back / Cancel request
- **Share confirm (tool, lender):** Share this meeting address with {name}? / {address} (data) / Share / Go back
- **Too many address updates** (`meeting_share_limit`: 3 per loan in 24 hours): That's a lot of address updates for one loan. Try again later.

### 39.11 Out card, checking the return, return check card

**Out card**
- **Title, borrower (existing, 30.5):** You're borrowing {item} from {name}.
- **Title, lender (existing):** {name} has {item}.
- **Title, lender, the borrower's account was deleted (existing):** A deleted account has {item}.
- **Return time line (existing):** Agreed return time: {date} / The return time has passed.
- **Meeting place block (existing, 37.5).**
- **Button, borrower:** I've returned it
- **Button, lender:** Check the return
- **Undo button**, shown only to the person who didn't mark the handoff, for 24 hours and until the borrower marks the item returned, once per person per loan (O1 A, F3, F13):
  - Lender: It wasn't handed over
  - Borrower: I didn't get it
- **Line under the undo button:** You can undo the handoff until {date}.
- **Undo confirm:**
  - Title: Undo the handoff?
  - Body, lender: Only do this if {name} doesn't have {item}. The loan goes back to Approved, so you can hand it over again. You can undo a handoff on this loan once.
  - Body, borrower: Only do this if you never got {item}. The loan goes back to Approved, so it can be handed over again. After that, only {name} can cancel the loan. You can undo a handoff on this loan once.
  - Body, borrower, when the lender has blocked them (the undo cancels the loan instead; F2(2) refinement): Only do this if you never got {item}. This cancels the loan. The handoff stays on record.
  - Buttons: Undo handoff / Go back (existing)
  (1号: show the third body under the same condition the database uses for this path, the lender's block on the borrower.)
- **Undo refused** (`handoff_undo_closed`: the one undo was used, the 24 hours are over, or the item was marked returned): This handoff can't be undone any more. If something's wrong, you can report it.
  (Fits both people. The borrower's only option then is to report; the lender can also check the return.)
- **"I've returned it" confirm:** Gave {item} back? / Only tap this once {name} has it back. Then they check it and close the loan. / I've returned it / Not yet

**Checking the return (lender; "Check the return" on the out card, or the return check card)**
- The dialog keeps section 13 (existing): How did it come back? / {item}, borrowed by {name}. Check the item and tell us. This closes the loan. / Returned OK / Damaged or lost / the note field and its rules / the damaged confirm (Mark as damaged? …).
- **Changed description under Returned OK:** Everything's fine. No damage price is due.
  (Replaces "Everything's fine. Nobody owes anything.": a fee agreed between the two people can still be owed.)
- **Returned OK confirm (new):** Mark {item} as returned OK? / This closes the loan with no damage, so no damage price is due. / Returned OK / Go back
- **Damage not possible yet, reasons:**
  - Existing: You can report damage from one hour after the handoff.
  - The borrower didn't confirm the handoff (28's 24-hour rule): {name} didn't confirm the handoff, so you can report damage from {date}.
  - The same as an error, when no date is at hand (`damage_unconfirmed`): {name} didn't confirm the handoff, so you can report damage 24 hours after it.

**Return check card**
- **Title, lender:** {name} says {item} is back. Check it.
- **Title, lender, the borrower's account was deleted:** A deleted account says {item} is back. Check it.
- **Title, borrower:** You said {item} is back.  (6号's wording in components/messages/cards/copy.ts, accepted 2026-11-05)
- **Line, borrower:** Waiting for {name} to check it.
- **Buttons, lender:** Returned OK / Damaged or lost (existing) / Not back yet
- **Tool, both (existing):** Propose a return time

**A card locked as damaged**
- **Label above the lender's note:** Damage note
- **Price (existing):** Damage price: {price}  /  No charge if damaged
- **Line, only when there is a damage price:** You two settle the damage price directly. The site doesn't collect or hold payment.

### 39.12 Queue offer card and address update card

**Queue offer**
- **Title, the person in line (existing):** Your turn: {title}.
- **Countdown (existing, section 10):** Respond within {left} to keep your spot.  /  under 6 hours: Last call: {left} left to respond.
- **After 48 hours, the person in line (changed, also on My queue):** Time's up. This one moved on to the next person in the queue. You can join the queue again later.
  (Replaces "…You can rejoin the queue any time.": joining is now limited to 3 times per item in 7 days. Same "again later" as the pass confirm below.)
- **Owner (existing, 29.1):** {item} is offered to {name}, next in line. / If they don't answer, you can skip them and offer it to the next person.
- **Owner, after 48 hours:** {name} didn't answer within 48 hours. Skip them to offer it to the next person.
- **The item was taken down** (Claim hidden; Pass and Skip stay): This item was taken down.
- **Buttons (existing):** Claim it / Pass for now (the person in line) / Skip (the owner)
- **Claim sheet:** title "Your turn: {title}." (existing), the request form's three checkboxes and their errors (existing), button "Claim it" (existing).
- **Pass confirm (also on My queue):** Pass on {item}? / It goes to the next person in line. You can join the queue again later. / Pass for now / Go back
  ("Again later", not the plan's "any time": joining is now limited to 3 times per item in 7 days.)
- **After passing (existing):** You passed on {title}. It moves to the next person in line.
- **Skip confirm (existing, 29.1):** Skip this offer? / {name} loses this turn, and the next person in line gets the offer. / Skip / Go back
- **The offer moved on meanwhile (existing, 34):** This offer isn't waiting any more. It was already answered, skipped or ran out of time.

**Address update card** (no address in it; the address shows on the approved or out card)
- **Lender:** You shared a new meeting address for {item}.
- **Borrower:** {name} shared a new meeting address for {item}.

### 39.13 Outcome lines (locked cards)

A locked card shows its outcome and the time: {outcome} · {time}  (key "card outcome::{outcome} · {time}"; the order may change per language). The outcome labels, by the code's outcome name:
- accepted: Approved  (existing)
- declined: Declined  (existing)
- withdrawn: Cancelled  (existing)
- cancelled: Cancelled by {name} / Cancelled by you / Cancelled by a deleted account / with no actor: Cancelled (existing)
- picked_up: Picked up
- handed_off: Handed over
- agreed: Agreed
- countered: {name} suggested another time / You suggested another time / A deleted account suggested another time
- replaced: Replaced by a newer time
- brought_back: Brought back
- returned_ok: Returned OK  (existing)
- damaged: Damaged or lost  (existing)
- undone: Undone: not handed over
- undone_blocked (the borrower's undo after the lender blocked them; the loan ends as cancelled and the handoff record stays):
  - lender's view: {name} said they didn't get it, so the loan was cancelled
  - borrower's view: You said you didn't get it, so the loan was cancelled
  - the borrower's account was deleted later: A deleted account said they didn't get it, so the loan was cancelled
- not_back: Not back yet
- claimed: Claimed
- passed: Passed
- skipped: Skipped
- expired: Ran out of time
- closed: Closed
- info (address update card): no outcome line
(No label ends with a full stop, because the time follows.)

### 39.14 Announcements (screen readers; the other person's actions only)

These replace the 33.1 draft "This loan was updated.".
- New message from {name}
- {name} wants to borrow {item}.  (existing)
- {name} approved your request for {item}.
- {name} declined your request for {item}.
- {name} cancelled the request for {item}.
- {name} cancelled the loan of {item}.
- {name} proposed a return time for {item}: {date}.  (39.9)
- {name} accepted the return time for {item}.
- {name} has {item}.  (existing; the borrower tapped "I've got it")
- {name} marked {item} as handed off to you.
- {name} undid the handoff of {item}.
- {name} said they didn't get {item}, so the loan was cancelled.
- {name} says {item} is back. Check it.  (39.11)
- {name} says {item} isn't back yet.
- {name} marked {item} as returned OK.
- {name} marked {item} as damaged or lost.
- Your turn: {title}.  (existing)
- {name} passed on {item}.
- {name} skipped your turn for {item}.
- {name} shared a new meeting address for {item}.  (39.12)

### 39.15 Card errors and refusals

- **Someone answered the card first** (CARD_ANSWERED): This card was already answered.
- **The card or loan changed meanwhile** (CARD_CHANGED; also `handoff_not_open`, `return_mark_locked`, and an Approve refused by `request_unavailable` in a race): This card changed. Take another look.
- **Network or unknown failure on a card button:** That didn't go through. Please try again.
- **A request refused because of a block** (`request_unavailable`; item page and claim sheet; neutral): You can't ask to borrow this item.
- **A queue join refused because of a block** (`queue_unavailable`; neutral): You can't join the queue for this item.
- **Too many queue joins** (`too_many_joins_for_item`: 3 per item in 7 days): You've joined the queue for this item too often. Please try again in a few days.
- **A request or queue join that would start a new chat over the daily limit** (`conversation_cap_reached` from `requestItem`): This would start a new chat, and you've started a lot of new chats in the last 24 hours. Please try again later.
- The existing mappings in components/borrowing/shared.ts stay.

### 39.16 Changed and retired strings (apply with the release)

**Changed (old -> new)**
1. Rate limit (29.1): "You've sent a lot of messages in the last hour. Please wait a bit and try again." -> "You're sending messages fast. Wait a bit, then try again."
2. Delete dialog (17.7), "What will be deleted": 'The text of messages you sent (replaced with "[message removed]")' -> 'The text of messages you sent (replaced with "[message removed]"), except the copy kept with a report about one of them'
3. Delete dialog, "What will be deleted", new last line: Your blocks, other members' blocks of you, and how far you've read in each chat
4. Delete dialog, "What will be kept": "Messages the other person sent in your conversations" -> "Messages the other person sent in your chats"
5. Delete dialog, "What will be kept", new line after the borrowing records: Loan cards in your chats (as borrowing records, without your name)
6. Delete dialog, "What will be kept": "Reports" -> "Reports, and the copy of any message they point to"  (items 2 to 6 reached the code on 2026-11-05, components/settings/shared.ts, after a late check; translated in all 11 languages the same day)
7. "Mark as handed off" confirm body: "Do this once {name} has the item. When it comes back, check it under Out on loan." -> "Do this once {name} has the item. If they didn't get it, they can say so within 24 hours." (The no-name version "Do this once the item has been handed over. When it comes back, check it under Out on loan." goes: an approved loan whose borrower deleted the account is closed, so it can't be handed over.)
8. Under Returned OK (section 13): "Everything's fine. Nobody owes anything." -> "Everything's fine. No damage price is due."  (coordinator OK, 2026-11-05)
9. Me page: the two 30.6 lines -> "Your move in {count} chat(s)" (39.5).
10. Profile: Report moves into the "More actions for {name}" menu (39.5).
11. NOT NEEDED (2026-11-05: 1号 removed the sample link from /messages, so these are not in the code and are not translated). Was: only if the sample link stays on /messages (1号, 6号): "Preview: sample conversation" -> "Preview: sample chat"; "Uses sample data, so you can see how messaging will look. Nothing in it is real." stays; "Open the sample conversation" -> "Open the sample chat"; "Sample conversation. Nothing here is real or saved." -> "Sample chat. Nothing here is real or saved."
12. Queue offer timed out (section 10; My queue and the offer card): "Time's up. This one moved on to the next person in the queue. You can rejoin the queue any time." -> "Time's up. This one moved on to the next person in the queue. You can join the queue again later."  (coordinator OK, 2026-11-05)
13. The 48-hour explainer on My queue (section 10; components/queue-list.tsx:198, key with <strong>): "<strong>Why 48 hours?</strong> So items don't sit idle while people are away from their phones. When it's your turn you have 48 hours to respond. Miss it and the item passes to the next person; you can always rejoin." -> "<strong>Why 48 hours?</strong> So items don't sit idle while people are away from their phones. When it's your turn you have 48 hours to respond. Miss it and the item passes to the next person; you can join the queue again later."  (coordinator OK, 2026-11-05; keep the <strong> tags in every language)

**Expected to retire** (the extract decides: anything no longer in the code leaves en.json, and I then remove it from the 11 dictionaries)
- The per-loan thread (16a, 17.6, 30.5): "One conversation per loan. Use it to agree a time and place for the handoff.", "No conversations yet. Requests you send or get show up here.", "Messaging opens once the lender approves the request.", "Messaging opens once you approve the request.", "This loan is finished. You can still message each other about a damage claim.", "This request is closed, so you can't send new messages.", "No messages yet. Say hello and agree a time and place.", "Write a message", "Report this conversation", the title and list formats with "about" and "with", the 30.5 card titles and hints, "Queue offers on your items" and "No offers waiting right now." (Skip is on the card now).
- "This conversation has reached its message limit." (`thread_full` is gone).
- "Approved. You can now message {name} about the handoff." and "Approved." (anyone can message now; the card locks and shows "Approved").
- "Open the request" (30.1) and the 30.6 Me-page lines.
- The 33.1 draft "This loan was updated." (never in the code).

### 39.17 Elsewhere in this file

- 16a and 17.6 (the per-loan thread), 30.5 (request card on the thread) and 30.6 (Messages list): replaced by this section when the batch ships.
- 17.7: the delete dialog lists change as in 39.16 (2 to 6).
- 17.9: line 618 ("This request is closed…") goes; 619 (the deleted-account line) stays and is used by the composer notice.
- 29.1: the rate-limit line (39.16, 1) and its note; "This conversation has reached its message limit." goes; the "already reported" note changes (39.7).
- 29.3 (fair use, draft for the terms or an FAQ, not shipped): when it is used, add "new chats" to the list of limits.
- 33.1: the unread name, "9+" and "New message from {name}" moved here (39.1, 39.2); "This loan was updated." is replaced by 39.14. 33.2: the read-time half is in the privacy draft below (39.18); the live-updates half waits for the realtime batch (29).
- 36: "Message {name}" docks with the short label "Message"; Report no longer docks.
- 18.1 screen 4 ("Chat through site messages only; your email is never shown to anyone.") and 37.5 stay true.
- Section 9 (Report): a message can now be reported too (39.7).
- 26 (What's new): the entry for this batch is the two 2026-11-06 groups at the top of section 26 (Chat with any member; A cleaner look, and settings in new places).
- 15: has the privacy changes of 39.18 since 2026-11-05 (they ship with the batch).

### 39.18 Privacy page (messages batch; DRAFT; applied 2026-11-05)

Applied on 2026-11-05 (coordinator's go): the 14 replacements below are in section 15 of this file, in docs/legal-drafts/<code>/privacy.md and in content/legal/<code>/privacy.md for all 12 languages (each content file a byte copy of its draft, checked with cmp), with `updated: 2026-11-05`. These files ship in the same commit as the messages batch code (landing order step 10). The list stays here as the record of what changed.

Rules followed:
- Facts only; no legal wording is invented. The page uses "conversation"; the screens say "chat", so the new Messages bullet names both once.
- The two O6 facts are written as the owner chose them (option A and A) and carry no marker: "Moderators read a reported message and the conversation around it in the Supabase dashboard; other conversations are not read unless the law requires it." and the *Messages:* retention paragraph (no automatic expiry; "[message removed]" when the sender deletes the account).
- Every other new or changed statement carries the existing [NEEDS REVIEW: …] format with its source. Where a changed sentence already had a marker, the new source was added inside that marker instead of a new one.
- Dropped from the plan's draft: the :43 sentence about an undone handoff sharing the address again. An undo now keeps the borrower's existing copy (4号 F2(1)), so "It is the address at the time you approved" stays true.
- Unchanged and still true: :30 (the profile doesn't list who you lent to or borrowed from), the queue privacy in :36, :56 (no exact point on the map), :82 (no new local storage: plan 4.6 keeps no draft in local storage), :116 (the borrower's copy of the address is deleted at close; a cancellation after an undo under a block is a close too), :124 (Age). No avatar images are shown in this batch, so there is no new third-party request. Terms: no change (plan 5.4).
- `updated:` 2026-11-05 in all 12 files. If 4号's review changes the text, set it again to the day the text is final.

Counts after the change (English; the 11 translations must match): 13 `##` headings (unchanged), 33 bullets (was 32), 42 [NEEDS REVIEW (was 35), 13 [TO CONFIRM (unchanged), 4 "NEEDS REVIEW." inside a [TO CONFIRM] (unchanged), 3 [contact email] (unchanged), 2 [message removed] (was 1), 8 bold "(DRAFT, needs review)." leads (was 6). The counts table in docs/legal-drafts/README.md follows when the files change.

For the translations: the screen now shows "[message removed]" as a translated label (6号 S12 c, 39.2), no longer the stored English text. So the privacy page in each language uses that language's translation of the key "[message removed]", and the README line "[message removed] stays in English because the database stores that exact text" changes with this batch.

The 14 replacements (the text to replace is quoted exactly as it is in content/legal/en/privacy.md today):

**1. What we collect, Borrowing records (line 19): the bullet grows, and a new bullet Messages and chats follows it**

Replace:

> - **Borrowing records:** requests, queue entries, approvals, handoff and return markings (OK or damaged), and related notes.

With:

> - **Borrowing records:** requests, queue entries, approvals, handoff and return markings (OK or damaged), and related notes. Either of you can mark the handoff, the borrower can mark the item as returned, and the lender can answer that it isn't back yet; we store who marked each step and when, including a handoff that was undone. Each step also shows as a loan card in your conversation with the other person: which step, the item's name, who tapped it and when. [NEEDS REVIEW: based on the loans columns handed_off_by and borrower_returned_at and the loan_cards table in supabase/27-loan-cards.sql, not applied yet.]
> - **Messages and chats:** the messages you send and receive (the text, who sent it and when) and your chats, which we call conversations here: one per pair of members. For each conversation we store its two members, who started it, how (with a message, a request or by joining a queue) and when; this is how the daily limit on new conversations is counted. We also store the members you block, and how far you have read in each conversation, only to count your unread messages. [NEEDS REVIEW: based on the conversations, conversation_reads and blocks tables and the new messages columns in supabase/26-conversations.sql, not applied yet.]

**2. What we collect, Reports (line 20)**

Replace:

> - **Reports:** reports you send, and reports made about you or your listings.

With:

> - **Reports:** reports you send, and reports made about you or your listings. A report can point to one message. Then a copy of that message's text is kept with the report, also if its sender later deletes their account. [NEEDS REVIEW: based on the reports columns reported_message_id and message_snapshot in supabase/26-conversations.sql, not applied yet; owner decision O4, 2026-11-04.]

**3. Where it is stored (line 26), first sentence**

Replace:

> Your account, profile, listings, borrowing records and photos are stored with Supabase

With:

> Your account, profile, listings, borrowing records, messages, conversations and photos are stored with Supabase

**4. What other users can see, end of the Queues paragraph (line 36): the messages sentence goes, and two new paragraphs follow**

Replace:

>  Your email address is never shown publicly. Once a request is approved, lender and borrower contact each other only through the site's in-app messages.

With:

>  Your email address is never shown publicly or to other members.
>
> **Messages and conversations (DRAFT, needs review).** Any signed-in member can message any other member. A conversation, with its messages and loan cards, can be seen on the site only by its two members. Messages are not end-to-end encrypted: the people who run the site can read them in the database. [NEEDS REVIEW: based on the row-level security of conversations, messages and loan_cards in supabase/26-conversations.sql and 27-loan-cards.sql, not applied yet.] Moderators read a reported message and the conversation around it in the Supabase dashboard; other conversations are not read unless the law requires it. There are no read receipts, typing indicators or online status: the other person is not told when you read their messages. [NEEDS REVIEW: messages batch, plan sections 1.11 and 4.12; recheck when live updates are added.]
>
> **Blocking (DRAFT, needs review).** You can block any member. Then neither of you can message the other, ask to borrow the other's items or join the other's queues. Open requests between you are closed, and your places in each other's queues end. If you are the lender on a loan that isn't handed over yet, it is cancelled and your meeting address stops showing. Loans where you are the borrower, and loans already handed over, keep working through their cards until they end; for an item you lent that is already handed over, the borrower still sees your meeting address until the loan ends. The person you block can still see your public profile and listings, read your past messages and report you. We don't send them a notice, but they may notice, because their messages, requests and queue joins to you stop going through. [NEEDS REVIEW: based on block_member in supabase/26-conversations.sql (not applied yet) and section 1.8 of the messages plan.]

**5. Location and maps, the approved borrower's address (line 43), first sentence**

Replace:

> - The borrower you approve gets the exact address as text on that loan's messages page, from the moment you approve while the item is approved or handed off.

With:

> - The borrower you approve gets the exact address as text on that loan's card in your conversation with them, from the moment you approve while the item is approved or handed off; the card itself stores no address.

**6. The same bullet, its marker**

Replace:

> They never get the coordinates. [NEEDS REVIEW: based on loan_meeting_places, loan_meeting_place and share_meeting_place in supabase/23-item-locations.sql (applied).]

With:

> They never get the coordinates. [NEEDS REVIEW: based on loan_meeting_places, loan_meeting_place and share_meeting_place in supabase/23-item-locations.sql (applied); the card reads the borrower's copy and stores no address (messages plan 1.14, supabase/27-loan-cards.sql, not applied yet).]

**7. Analytics and cookies (line 73), the IDs removed from page paths**

Replace:

> Before a page view is sent, we remove item, loan and profile IDs from the page path,

With:

> Before a page view is sent, we remove item, conversation, loan and member IDs from the page path,

**8. The same paragraph, its marker**

Replace:

> [NEEDS REVIEW: based on the builder's check of the code on 2026-10-20; the /results/ path from 4号's check of the G build on 2026-11-03.]

With:

> [NEEDS REVIEW: based on the builder's check of the code on 2026-10-20; the /results/ path from 4号's check of the G build on 2026-11-03; conversation and member IDs (/messages/{id}, /messages/with/{id}) from 4号's check of scrubUrl in components/analytics.tsx for the messages batch on 2026-11-05.]

**9. How we use it (line 90)**

Replace:

> give the meeting address to the borrower you approve, let lenders and borrowers contact each other, handle reports,

With:

> give the meeting address to the borrower you approve, let members message each other, handle reports and blocks,

**10. The same paragraph, its marker**

Replace:

> [NEEDS REVIEW: meeting places added for batch G; listings near you added 2026-11-03.]

With:

> [NEEDS REVIEW: meeting places added for batch G; listings near you added 2026-11-03; messages between any members and blocking added with the messages batch.]

**11. Keeping and deleting data, the deletion paragraph (line 114)**

Replace:

> When you do, your profile, your items and their photos, and your place in queues are deleted. Your pending and approved requests are closed, and the text of messages you sent is replaced with "[message removed]". Borrowing records (item name, dates, damage price, damage notes and status), messages the other person sent in your conversations, and reports are kept but no longer linked to you.

With:

> When you do, your profile, your items and their photos, your place in queues, your blocks and other members' blocks of you, and how far you have read in each conversation are deleted. Your pending and approved requests are closed, and the text of messages you sent is replaced with "[message removed]" in every conversation, except the copy kept with a report about one of your messages. Borrowing records (item name, dates, damage price, damage notes and status), the loan cards in your conversations (they show "Deleted account" instead of your name), messages the other person sent in your conversations, and reports are kept but no longer linked to you. Your conversations stay for the other person.

**12. The same paragraph, end of its markers, then a new *Messages:* paragraph**

Replace:

> Based on supabase/05-messages-and-deletion.sql, which has not been run yet.]

With:

> Based on supabase/05-messages-and-deletion.sql, which has not been run yet.] [NEEDS REVIEW: blocks, read marks, loan cards and the report copy, based on supabase/26-conversations.sql and 27-loan-cards.sql (not applied yet) and owner decision O4.]
>
> *Messages:* there is no automatic expiry. Messages become "[message removed]" when their sender deletes the account.

**13. Your choices (line 120), blocking**

Replace:

> You can refuse location access, or turn it off again in your browser or device settings.

With:

> You can block a member from their profile or from your conversation with them, and unblock them in Account settings. You can refuse location access, or turn it off again in your browser or device settings.

**14. The same paragraph, its marker**

Replace:

> [NEEDS REVIEW: meeting address and location choices added for batch G; asking again added 2026-11-03.]

With:

> [NEEDS REVIEW: meeting address and location choices added for batch G; asking again added 2026-11-03; blocking added with the messages batch.]

## 40. Account settings, Appearance on the Me page, and the Language page (owner request, 2026-11-05)

Folded into the messages batch (the owner chose this; it ships with it). Coordinator's brief of 2026-11-05; 6号 wires the UI, 1号 runs `bun run i18n:extract`. No legal text is involved. Translated in all 11 languages the same day (machine-assisted, not reviewed by native speakers).

**1. "Settings" becomes "Account settings"** wherever it names the account settings page: the page title (h1, browser tab, back bar), the Me row (18.3), the profile header button and the desktop account menu item. The URL stays /settings. Every use of the key "Settings" meant this page, so the key is retired. Other "settings" in the dictionaries are left alone: the iPhone Settings app and Chrome's "Site settings" in the location help (37), and two changelog entries (26) that say "in your settings" in lowercase as history.
- **Account settings**  (new; replaces "Settings")
- **Docked short label of the profile header button (36):** Settings  (new; key "body header short::Settings"; it must appear word for word inside "Account settings", in every language)
- **Me row subline:** Profile and account  (existing, kept: without the Appearance row the page holds the profile, This device, Blocked members and Delete account, and the line still says that)
- **Too many blocks (39.6):** You've blocked a lot of members. Unblock someone in Account settings first.  (changed; was "...in Settings first.", lib/messages/errors.ts)

**2. Appearance moves to the Me page.** The row leaves the Account settings page and becomes its own Me row between Account settings and Language: title "Appearance", subline the current choice ("System" / "Light" / "Dark"), all existing. The desktop account menu gets an "Appearance" item (existing key) after Account settings: Profile / Account settings / Appearance / Send feedback / Sign out. The Appearance page's back bar goes to the Me page when signed in. See 18.3, 24 and 35.

**3. The Language page becomes one list with a confirm dialog** (32 has the layout and behaviour).
- **Dialog title (written in the target language; {language} = its own name):** Switch to {language}?
- **Dialog line:** The site will show in this language on this device.
- **Dialog buttons:** Cancel (existing) / Switch (key "language dialog::Switch")
- **Second line of each row, the language's name in the page language** (keys "language name::…"; each dictionary's own language must equal its nativeName in i18n/config.ts, so the current row hides it): English / Chinese (Simplified) / Chinese (Traditional) / Japanese / Spanish / French / Arabic / Tagalog / Vietnamese / Korean / Portuguese (Brazil) / Russian
  (Tagalog, not Filipino: the site's tl language calls itself "Tagalog". Chinese is named by script, Simplified and Traditional, not by country, matching 简体中文 and 繁體中文. Portuguese is "Portuguese (Brazil)", matching "Português (Brasil)".)
- Translators' notes on the title: {language} is always the target's own nativeName, capitalized as a list label. Where a capitalized language name in the middle of a sentence would look wrong (es, fr, pt, ru, vi), the translation puts it in that language's quote marks so it reads as a label, e.g. es "¿Cambiar el idioma a «Español»?". Several translations of the line name their own language ("em português", "на русском") instead of "this language", which reads better and is the same thing, since each dictionary's line is only ever shown for its own language.
- **Retired:** "Settings", "You've blocked a lot of members. Unblock someone in Settings first."  ("Save" stays: the loan card dialogs use it.)

**Privacy page pointer (coordinator's call, 2026-11-05):** "unblock them in Settings" became "unblock them in Account settings" in section 15, in 39.18 and in all 12 privacy pages (docs/legal-drafts and content/legal, byte copies checked with cmp; each translation uses its dictionary's "Account settings"). Only that label changed: it is a pointer to a UI label, not new legal wording. `updated:` stays 2026-11-05, since these files already changed in this unreleased batch.
**Not changed:** the footer language menu still switches at once, without the dialog (the owner's request was for the page). The copy-<code>.md docs are not updated for this section (deferred, like section 39), except their section 15, which mirrors the privacy pages.

## 41. Sign-in and sign-up step by step, the Me button, and the copy of pages on the device (next batch, 2026-11-06)

Source: docs/next-batch-plan.md (the answers, parts A to D, and "Copy 5号 needs"). Nothing here is live until the next batch ships. Every string is new unless marked existing. 1号 and 6号 wire the UI, 1号 runs `bun run i18n:extract`. Translated in all 11 languages on 2026-11-06 (machine-assisted, not reviewed by native speakers; docs/i18n-dictionary-notes.md). Voice: game-style, friendly, direct; no emoji. The tab cross-fade (part B) has no strings.

### 41.1 Shared by both forms

- **Step 1 heading (sign-in and sign-up, one key):** What's your email?
- **Email line on the password step, sign-in:** Signing in as {email}
- **Email line on the password step, sign-up:** Signing up with {email}
  ({email} is exactly what the person typed in the email field on this page, shown in a `<bdi dir="auto">`. It is never translated, never loaded from the server and never stored: the section 17 exception.)
- **Link-styled button after the email line:** Change email
  (One key that is both the visible text and the accessible name, so no aria-label is needed. It does what Back does on the password step: back to the email step.)
- **Progress, screen readers only (in each field's description):** Step {n} of {total}  (existing, 38.1)
- **Buttons under the field:** Next (existing) on every step but the last; Back (existing) from the second step on. On the last step the one submit button says Sign in / Signing in… or Create account / Creating account… (all existing).
- The page titles and subtitles stay above the steps (17.1, 17.2). There is no server call before the last step, so no step ever says whether an account exists.

### 41.2 Sign-in steps

1. **What's your email?** Label "Email" (existing). "New here? Create an account" (existing) stays below the form.
2. **Enter your password** The email line and Change email (41.1), label "Password", "Forgot your password?" (existing; it sits on this step), then Sign in.

- **Errors, all existing:** step 1 "Please enter a valid email address."; after submit, on step 2: "That email or password isn't right. Try again.", "Please verify your email before signing in." with "Resend verification email", "Too many tries. Please wait a few minutes and try again.", "Something went wrong. Please try again."
- **New error, step 2, when Next or Sign in is tapped with the password empty:** Please enter your password.
  (Without it an empty password would reach the server and come back as "That email or password isn't right", which is wrong when nothing was typed. It says nothing about accounts.)

### 41.3 Sign-up steps (the owner's order)

1. **What's your email?** (the same key as sign-in) Label "Email" (existing). "Already have an account? Sign in" (existing) stays below the form.
2. **Choose a password** The email line and Change email (41.1), label "Password", hint "At least 8 characters." (both existing), then Next.
3. **What should we call you?** Label "Display name" (existing).
   - **Hint (new):** Anyone visiting the site can see this name.
     (The step now stands alone, and the name is public: the profile record can be read by anyone, section 15.)
4. **Which city are you in?** Label "City (optional)" (existing).
   - **The button says Skip (existing) while the field is empty, and Next once something is typed**, the same as the listing form's optional description step (38.2). Both move on; the field stays optional.
5. **One last check** "I'm 18 or older." with its helper "You must be at least 18 to use this site.", and the terms line "I agree to the Terms of use and Privacy policy." (all existing), then Create account. ("One last check" and not "Almost there", which the page after submit already says.)

- **Errors, all existing, each on its own step:** "Please enter a valid email address."; "Your password needs at least 8 characters.", "Please choose a stronger password (at least 8 characters)."; "Please add a display name (up to 60 characters)."; "Please keep this under 80 characters."; "You need to be 18 or older to join.", "Please agree to the Terms of use and Privacy policy to continue."; and on the last step "We couldn't create your account. Please check your details and try again.", "Please wait a moment before asking for another email.", "Something went wrong. Please try again."
- A server error after submit goes back to the earliest step with a field error, in this order (plan A, Moving between steps).
- **On submit:** the neutral "Almost there. If this address can be used to sign up, you'll get an email from us shortly. Follow the link inside to finish." stays (17.2).

### 41.4 The Me button (phones)

- Me leaves the bottom bar, which keeps three tabs: Home / Lending / Messages (18.2).
- **The button:** round, at the end of the phone top bar (after the "My queue" button on Home), with our own Me icon and its tap animation. **Accessible name: Me** (existing), the same for signed-in and signed-out visitors: the button sits in the static shell and can't know which. Signed out it goes to sign-in, then back to the Me page, like the Me tab today. Hidden on /login and /signup. No new strings.
- **The Me page** opens as a pushed page with a back bar and no bottom bar. Its sub-pages keep their back bars (Account settings and My queue go back to Me; Language and Appearance go back to Me when signed in, else Home; sections 32 and 35 already say so).
- The avatar batch keeps the name "Me" when a member's photo replaces the icon.

### 41.5 The copy of pages kept on the device

- **No new strings.** While a member is signed in, item pages and their own Me, Lending and Queue pages show what this device saw last time, slightly dimmed and inert, until the fresh page arrives. No loading or updating text is shown (owner).
- On those four pages, the existing "Loading…" and "Loading your queue…" become screen-reader only, with or without a copy (coordinator's call, plan C, "The cold-load fallback"). On screen: blank, then the dimmed copy if there is one, then the fresh page. The keys stay; other pages keep their visible "Loading…".
- **For the owner (4号 (c)):** on a cold load the copy can only appear once the page's scripts have run, so the area is blank for a moment before it.
- **Privacy page, a new paragraph** right after the local storage paragraph (section 15; docs/legal-drafts and content/legal, all 12 languages; English first, translations after 4号's check), kept separate so the existing paragraph and its marker stay unchanged:

> While you are signed in, the site also keeps a copy of the item pages you looked at (the last 20, and only listings anyone can see) and of your Me, Lending and Queue pages in your browser's local storage on your device, so it can show that copy, dimmed, while a page loads. The copy holds your own profile (display name, city, the date you joined, bio and stats), what each item showed (title, status, category, condition, fee and damage price, description, and the public area text with the size of its circle), the stage and item title of each of your loans, the title, category and status of each of your listings, the stage of each item you are queued for (waiting, your turn, time's up or claimed) with its title and category, when you last saw each page, a scrambled form of your user ID and of each saved item page's ID (to tell whose copy it is and which item it belongs to), and the web address of each item's first photo. That address is public and contains the lender's and the item's internal IDs. For a listing anyone can see, it is the same address the item page shows to every visitor. The copy doesn't hold other members' names, messages, meeting addresses or coordinates, your location, countdowns, return times, your place in a queue or how many people are waiting. Nothing is kept while you are signed out. On this device, all of it is deleted when you sign out, when you delete your account, and when another member signs in here. If you delete your account, a copy on your other devices is deleted the first time the site is opened there after your sign-in has ended, which can take up to about an hour. A copy is never shown more than 7 days after you last saw that page, and an older copy is deleted the next time you open the site; if you don't open the site again, it stays until your browser clears this site's data. It is not a cookie and is not sent to us. [NEEDS REVIEW: the full note is in section 15 and on the privacy pages.]

  (A plain statement of what the plan says the code does: when, what, where, why, what is never kept, when it goes. No legal wording. Not "deleted after 7 days": an old copy is deleted the next time the site is opened (4号 S3 iii). The photo address is named in the list, as the coordinator decided, with its IDs, so the "doesn't hold" sentence stays true. "Fee and damage price" is the item page's price box. "The stage of each of your loans" is the status Lending shows for a loan in progress. If 1号's allow-lists change, this list changes with them.
  4号's review of the English (2026-11-06), applied the same day: S1, the photo address is the item page's address only for a listing anyone can see (Lending also keeps the first photo of your own taken-down listings; the address is still public); S2, the list adds your own user ID (the user-switch check; "user ID" as elsewhere on the page) and when you last saw each page (the 7-day rule); M1, deletion on this device versus your other devices after an account deletion. Open: 1号 may still change whether the item copy stores the queue count (4号's M3); the coordinator says if the paragraph must follow.
  1号's check against lib/last-seen.ts and components/last-seen/ (2026-11-06), applied the same day: the Queue copy keeps each entry's stage (waiting, your turn, time's up, claimed) with the item's title and category, never the place in line; the device keeps no plain user or item IDs, only a scrambled form (a hash) of the user ID (the owner record) and of each saved item page's ID (its storage key), so "your own user ID" became "a scrambled form of your user ID and of each saved item page's ID" ("scrambled", not "one-way" or "encrypted": item IDs are public, so a stored hash can be matched against a known ID); the area keeps whether its circle is the wide one ("Within about 7 km" / "Within about 1.5 km"); after an account deletion, other devices clear their copy once the sign-in there has ended, up to about an hour later (tokens are checked locally until they expire, 3600 s by default). The item copy keeps only the status badge, never the queue count, so M3 needs no change unless 1号 changes it.
  4号's check of part C against this text (2026-11-06): every clause holds, "up to about an hour" included; one omission, filled the same day: Lending keeps the stage and item title of each of your loans and the title, category and status of each of your listings (the listings' first photo is already in the photo clause). Part C is off the [NEEDS REVIEW] note; the marker itself stays, as on every paragraph of the page. The project's sign-in token lifetime can't be read with the tools at hand, so the text assumes the default, 3600 s, and the note says so (coordinator, 2026-11-06). The 11 translations of this round followed the same day.
  `updated:` 2026-11-06 for now; at release it becomes the real ship date, like the What's new date (4号's M2).)

### 41.6 What's new

The 2026-11-12 group in section 26 (Sign in step by step, and a new Me button); it was "Coming soon" with date null until its ship date was set on 2026-12-21.

### 41.7 New keys (for `bun run i18n:extract` and the translators)

What's your email? / Enter your password / Choose a password / What should we call you? / Which city are you in? / One last check / Signing in as {email} / Signing up with {email} / Change email / Please enter your password. / Anyone visiting the site can see this name. / and the five What's new strings in section 26 (the heading and four bullets). 16 keys, no plurals, no context keys.

Translators' notes: {email} stays as it is and is shown as typed. "Change email" is a button: an imperative or the language's usual button form. The headings are questions to the person, in the dictionary's usual register for "you". "Which city are you in?" asks for a city or area, as the field "City (optional)" does. "One last check" is a heading before the two checkboxes, not a warning.

**Not changed:** the access password page, forgot password, check email and reset password (one field each). The actions' checks and error messages. The desktop header and its account menu. Home has no copy on the device.

## 42. Full-screen map and exact meeting spots (owner request, 2026-12-20)

Source: the owner's request of 2026-12-20 ("map模式下map應該覆蓋全屏，電腦版左側顯示該區域的物品，將物品交易地點改為精準位置。地圖的配色改的更像軟件的配色") and the tab answers of the same day:
- A signed-in member sees each listing's exact meeting spot (the pin) on the home map and on the item page.
- A visitor who isn't signed in keeps the approximate area.
- The written address stays as it is (the borrower's, after approval).
- Every existing listing switches at once.
- On desktop the list beside the map follows the map live.

**Split into two releases (owner, 2026-12-24).** Phase 1: the full-screen map, the live list beside it on a computer, the sliding switch between List and Map, the map kept running behind the list, and the new base map colours and roads. Everyone, members included, still sees approximate areas, and the listing form keeps its live wording (37.1). Phase 2: exact meeting spots for signed-in members (supabase/31, the item page's map, the block rule), the form wording of 42.3 and 42.6 A to C, and the notice to existing lenders. Strings below are marked [phase 1] or [phase 2]. Phase 1 shipped on 2026-12-25 (commit 8f07d05); phase 2 ships the rest.

Code: components/catalogue/map-view.tsx, components/area-map.tsx, components/listing/address-field.tsx and area-preview.tsx, app/[locale]/item/[id]/page.tsx. SQL: supabase/31-exact-spots.sql. The strings in 42.1 to 42.3 are in the 11 dictionaries since 2026-12-20 (5号; machine-assisted, not reviewed by a native speaker); the phase 2 ones were out of the dictionaries from the split until phase 2. Voice: game-style, friendly, direct; no emoji.

### 42.1 Home map (Map tab, full screen)

- **Map region name (screen readers), signed-in member:** Map of items, exact meeting spots  [phase 2]
- **Map region name, not signed in:** Map of items, approximate areas (existing)  [phase 1: for everyone, members included]
- **List beside the map (desktop), heading before the map has shown its first view:** Items in this map area  [phase 1]
- **Its heading after that:** {count} item in this map area / {count} items in this map area (existing plural)  [phase 1]
- **Under it, when nothing is in view but the selection has items:** Nothing in this part of the map. Move the map or zoom out.  [phase 1]
- **Not signed in (beside the map on desktop, over the map on phones):** <link>Sign in</link> to see each item's exact meeting spot. Until then, each item shows as an approximate area.  [phase 2]

### 42.2 Item page (meeting area) [phase 2; in phase 1 the item page is unchanged (37.3)]

- **Signed-in member, map region name:** Map of the exact meeting spot
- **Signed-in member, caption under the map (in place of "Within about 1.5 km" / "Within about 7 km"):** The pin is the exact meeting spot. Only signed-in members see it.
- Not signed in: unchanged (37.3).

### 42.3 Listing form (meeting place) [phase 2; phase 1 keeps the live wording of 37.1]

- **Under the address step's map, and the caption of the overview's preview (replaces "Others see the shaded area, not the pin."):** Signed-in members see the exact spot (the pin). Visitors who aren't signed in see only the shaded area.  (Since 2026-12-21 the overview's preview has its own caption: 42.6 C.)
- **Checkbox (replaces "Show a wider area instead (about 5 km)"):** Show visitors who aren't signed in a wider area instead (about 5 km)
- **Shown when the wider area was switched on automatically (replaces the 37.1 line):** We couldn't find a neighbourhood name here, so visitors who aren't signed in see a wider area (about 5 km).

### 42.4 Retired strings (removed from the code; remove from the 11 dictionaries)

Phase 1 (shipped 2026-12-25) retired only the first string; phase 2 retires the other five.

- Areas are approximate (about 1.5 km). The List tab shows the same items. (37.6: the line above the map; the map now fills the screen)  [retired in phase 1]
- Others see the shaded area, not the pin.  [retired in phase 2]
- Show a wider area instead (about 5 km)  [retired in phase 2]
- We couldn't find a neighbourhood name here, so others see a wider area (about 5 km).  [retired in phase 2]
- Where you'll hand it over: a library, a park entrance or your door. Others only see the rough area until you approve a request. (retired in phase 2, replaced by 42.6 A)
- Others can see the areas of all your listings on your profile. (retired in phase 2, replaced by 42.6 B)

Translators' notes: "exact meeting spot" is the precise place to meet, shown as a pin; "approximate area" is the shaded circle. "<link>…</link>" wraps the words that open the sign-in page; keep the tags around the matching words. "{count}" stays as it is.

### 42.5 Privacy page changes (APPROVED by the owner 2026-12-21; drafted by 5号 2026-12-20, revised after 4号's review and the owner's block decision)

The privacy page (section 15; docs/legal-drafts/en/privacy.md, content/legal/en/privacy.md) said others see only an approximate area. With supabase/31 applied, signed-in members can see the exact meeting point of every listing on the public map, which is often the lender's home. The written address is unchanged. The code must not ship without these changes. Legal wording is not invented here: the changes below only describe what the code does, and each carries [NEEDS REVIEW] with its source.

**Status: approved by the owner on 2026-12-21 (all 13 changes), with 4号's three precision fixes (the profile shows area names, not of listings taken down; the item-page map loads only where the member can see the spot; the tile area is "about two kilometres across or less").** Applied on 2026-12-21 to section 15, docs/legal-drafts/<code>/privacy.md and content/legal/<code>/privacy.md in all 12 languages (each content file a byte copy of its draft), with `updated: 2026-12-21`. The 11 translations are machine-assisted, not reviewed by a native speaker. The files ship in the same commit as the map batch code. The list below stays as the record of what changed.

**Split (owner, 2026-12-24).** Phase 1 shipped only the sentence under "Added after the 13 changes" below and the marker corrections listed there (commit 8f07d05, 2026-12-25, with `updated: 2026-12-25`). The 13 changes ship with phase 2: on 2026-12-25 they were laid on the shipped phase 1 pages in all 12 languages (docs/legal-drafts and content/legal, byte copies; section 15 and docs/copy-<code>.md section 15 to match), with `updated: 2026-12-25` (3号 sets the real ship date if phase 2 ships later).

Owner decisions this rests on (2026-12-20, through the coordinator): exact spots for signed-in members, full stored precision (no rounding), every existing listing at once; a block either way hides the spot (the member sees the area, like a visitor who isn't signed in); the written address stays the approved borrower's.

Facts it rests on (read in the code and SQL on 2026-12-20, not tested against a database):
- item_spots(uuid[]) in supabase/31: signed-in members who confirmed 18 or older (not anonymous Auth users; anon and public can't run it); every listing whose status is not hidden and that has a public area, so items out on loan too; no block either way between the member and the lender (26's _blocked); up to 1000 listings per call; returns the item id and the exact stored point, no address. A block hides future spots, not ones already seen.
- Visitors who aren't signed in, and members with a block, get only the public cells (map_points, items.approx_*), as before.
- The home map (components/catalogue/map-panel.tsx, up to zoom 18 for spots) and the item page (app/[locale]/item/[id]/page.tsx, components/item-spot-map.tsx, opens at zoom 16 on the spot, loads with the page, only when the member can see the spot: not blocked, 18 or older confirmed, listing not taken down) show the point as a pin.
- OpenFreeMap's tile description (tiles.openfreemap.org/planet, read 2026-12-20) has maxzoom 14: closer views reuse zoom-14 tiles (about 2.4 km across at the equator, smaller towards the poles), so the tile host learns an area of roughly 1 to 2 km around the spot, not the point.
- The map's automatic opening on your area (meCamera in components/area-map.tsx) zooms out to the nearest of the map's points, which are pins for a member. The Near me button (nearMeView) moves to the rounded position and uses no item points. Near you (items.approx in app/[locale]/page.tsx), Nearest and the distance badge (lib/location.ts byDistance) use the public areas for everyone.
- The copy of item pages kept on the device (components/last-seen/item-view.tsx) holds the area label, not the point, so the local-storage paragraph is unchanged.
- One item_locations row per listing, updated in place by set_item_location (supabase/23), so a changed spot overwrites the old one.

Unchanged and still true: line 18 (what we collect: nothing new is stored), line 49 (older listings without a meeting place), line 59 (what the tile host sees on any map), line 89 (the copy on the device). Line numbers are those of content/legal/en/privacy.md on 2026-12-20 (the same as the draft).

**Change 1: "What other users can see", end of the Queues paragraph (privacy.md line 37)**

Old:

> **Queues (DRAFT, needs review).** The owner of an item can see who is waiting in the queue for it, and the note on each queue entry, if there is one. Other members cannot see each other's queue entries. How many people are waiting for an item is public. [NEEDS REVIEW: based on the policy queue_select in supabase/02-rls.sql and the function item_queue_length in supabase/01-schema.sql, executable by anon.] If an item is out on loan, its page shows to anyone when it is expected back, without naming the people involved. [NEEDS REVIEW: based on the function item_return_time in supabase/16-loan-return-date.sql, executable by anon; it returns only the return time and whether both people agreed, never a name, a loan or a message.] Photos you upload for a listing are public: anyone who has the link to a photo can open it, whether or not they are signed in. [NEEDS REVIEW: based on supabase/03-storage.sql, where the item-photos bucket is public.] Don't put an exact address in a listing's title or description: the meeting address field is the place for it, and only the borrower you approve sees it. [NEEDS REVIEW: replaces "Your exact address should not be put in listings." for batch G.] Your email address is never shown publicly or to other members.

New:

> **Queues (DRAFT, needs review).** The owner of an item can see who is waiting in the queue for it, and the note on each queue entry, if there is one. Other members cannot see each other's queue entries. How many people are waiting for an item is public. [NEEDS REVIEW: based on the policy queue_select in supabase/02-rls.sql and the function item_queue_length in supabase/01-schema.sql, executable by anon.] If an item is out on loan, its page shows to anyone when it is expected back, without naming the people involved. [NEEDS REVIEW: based on the function item_return_time in supabase/16-loan-return-date.sql, executable by anon; it returns only the return time and whether both people agreed, never a name, a loan or a message.] Photos you upload for a listing are public: anyone who has the link to a photo can open it, whether or not they are signed in. [NEEDS REVIEW: based on supabase/03-storage.sql, where the item-photos bucket is public.] Don't put an exact address in a listing's title or description: the meeting address field is the place for it, and only the borrower you approve sees it. [NEEDS REVIEW: replaces "Your exact address should not be put in listings." for batch G.] Signed-in members can see the exact meeting spot of each of your listings as a pin on a map (not the written address), unless there is a block between you; see "Location and maps". [NEEDS REVIEW: item_spots in supabase/31-exact-spots.sql.] Your email address is never shown publicly or to other members.

**Change 2: "Location and maps" > What we store about location, bullet 1 (privacy.md line 46)**

Old:

> - When you list an item, you pick a meeting place: the spot where you hand it over, such as a library, a park entrance or your door. You move a map under a fixed pin and confirm the spot. You can search for a place or start from your current location, and the map can also open on your current area by itself (see "Your device location" below). We then fill in an address for that spot, which you can edit, for example "Library, north door". We store the spot you confirm (its exact coordinates; if the map was on your current position and you confirmed it there, that is where you were), the address text and whether you chose a wider area. Through the site only you can read them (the borrower you approve gets the address, see below); the people who run the site can read the database. [NEEDS REVIEW: based on the item_locations table (owner can read only their own rows, written only through set_item_location) in supabase/23-item-locations.sql (applied), and the map picker on the listing form (changed 2026-11-02: the stored point is the confirmed spot, no longer the address service's point; changed 2026-11-03: the map can open on the current position by itself, zoomed out, owner decision D5).]

New:

> - When you list an item, you pick a meeting place: the spot where you hand it over, such as a library, a park entrance or your door. You move a map under a fixed pin and confirm the spot. You can search for a place or start from your current location, and the map can also open on your current area by itself (see "Your device location" below). We then fill in an address for that spot, which you can edit, for example "Library, north door". We store the spot you confirm (its exact coordinates; if the map was on your current position and you confirmed it there, that is where you were), the address text and whether you chose a wider area. Through the site only you can read the address text (the borrower you approve gets it, see below), and signed-in members see the spot itself (see below). The people who run the site can read the database. [NEEDS REVIEW: based on the item_locations table (owner can read only their own rows, written only through set_item_location) in supabase/23-item-locations.sql (applied), and the map picker on the listing form (changed 2026-11-02: the stored point is the confirmed spot, no longer the address service's point; changed 2026-11-03: the map can open on the current position by itself, zoomed out, owner decision D5; since supabase/31-exact-spots.sql, item_spots gives signed-in members the point of every listing on the public map, never the address text).]

**Change 3: "Location and maps" > What we store about location, bullet 2 (privacy.md line 47)**

Old:

> - From the spot you confirm we work out a public approximate area and an area name (such as a neighbourhood and a city). Anyone can see them, including visitors who are not signed in. The area sits on a grid that is shifted by a secret amount fixed for each lender, so the point shown can be up to about 1.5 km from your meeting place, or about 7 km if you choose a wider area. Several listings at the same place share one area. If no neighbourhood or town name is found for your spot, the wider area is used automatically. Your public profile shows the areas of all your listings together with your name. [NEEDS REVIEW: based on location_offsets, item_location_cell and the items columns approx_lat, approx_lng, approx_step and city in supabase/23-item-locations.sql (applied), and the labelling steps in components/listing/actions.ts.]

New:

> - From the spot you confirm we work out a public approximate area and an area name (such as a neighbourhood and a city). Anyone can see them, including visitors who are not signed in, and visitors who are not signed in see only the area, never the spot. The area sits on a grid that is shifted by a secret amount fixed for each lender, so the point shown can be up to about 1.5 km from your meeting place, or about 7 km if you choose a wider area. The wider area changes only what is shown to people who see the area instead of the spot (see the next point). Several listings at the same place share one area. If no neighbourhood or town name is found for your spot, the wider area is used automatically. Your public profile shows the area names of your listings (not ones you've taken down) together with your name. [NEEDS REVIEW: based on location_offsets, item_location_cell and the items columns approx_lat, approx_lng, approx_step and city in supabase/23-item-locations.sql (applied), and the labelling steps in components/listing/actions.ts; what signed-in members see instead: supabase/31-exact-spots.sql; the profile lists only listings anyone can see, each card with its area label (app/[locale]/profile/[id]/page.tsx, components/item-card.tsx).]

**Change 4: new bullet right after the one above (becomes bullet 3 of What we store about location)**

Old: (none)

New:

> - Signed-in members can see the exact spot you confirmed for each of your listings on the public map, including items that are out on loan (not listings you have taken down). It is shown as a pin on the home map and on the item page, which also shows your display name, and their browser receives the spot's exact coordinates as you confirmed them, not just a picture of a map. They don't get the address text. Anyone who signs up with an email address and confirms they are 18 or older can become a member, and a member can collect the exact spots of all listings in bulk, not only look at them one at a time. If you block a member, or they block you, they see only the approximate area of your listings, like a visitor who is not signed in. A block doesn't take back a spot they have already seen, and they could still see it by signing in with another account. This applies to every listing with a meeting place, including listings made before this change; there is no setting to turn it off for one listing. The spot is often a home. If you'd rather members didn't see your door, choose a public place, such as a library or a park entrance: you can change a listing's meeting place at any time, and the old spot is overwritten (see "Keeping and deleting data"). [NEEDS REVIEW: based on item_spots in supabase/31-exact-spots.sql (signed-in members who confirmed 18 or older, not anonymous users; listings whose status is not hidden and that have a public area; no block either way between the member and the lender, 26's _blocked; up to 1000 listings per call; returns the item id and the point at full stored precision, no address), lib/data/spots.ts, components/catalogue/map-panel.tsx and app/[locale]/item/[id]/page.tsx.]

**Change 5: "Location and maps" > What we store about location, bullet 3 (now bullet 4) (privacy.md line 48)**

Old:

> - The borrower you approve gets the exact address as text on that loan's card in your conversation with them, from the moment you approve while the item is approved or handed off; the card itself stores no address. It is the address at the time you approved: if you change it later, they see the change only if you tap "Share updated address". Once the item is returned, or the request is declined or cancelled, they can no longer see it on the site, but they may have noted it down. They never get the coordinates. [NEEDS REVIEW: based on loan_meeting_places, loan_meeting_place and share_meeting_place in supabase/23-item-locations.sql (applied); the card reads the borrower's copy and stores no address (messages plan 1.14, supabase/27-loan-cards.sql, not applied yet).]

New:

> - The borrower you approve gets the exact address as text on that loan's card in your conversation with them, from the moment you approve while the item is approved or handed off; the card itself stores no address. It is the address at the time you approved: if you change it later, they see the change only if you tap "Share updated address". Once the item is returned, or the request is declined or cancelled, they can no longer see the address on the site, but they may have noted it down. Like other signed-in members, they can see the spot on the map while the listing is on it, unless there is a block between you (see above). [NEEDS REVIEW: based on loan_meeting_places, loan_meeting_place and share_meeting_place in supabase/23-item-locations.sql (applied); the card reads the borrower's copy and stores no address (messages plan 1.14, supabase/27-loan-cards.sql, not applied yet); the last sentence replaces "They never get the coordinates." for supabase/31-exact-spots.sql.]

**Change 6: "Location and maps" > Your device location, bullet 3 (privacy.md line 54)**

Old:

> - If you have said yes to location on this site, the Map tab on the home page opens centred on your area, rounded to about 11 km, and zoomed out far enough to show at least the nearest item. The map tile service (OpenFreeMap) can then tell your rough area from the map tiles it sends. In the same case, the map on the listing form opens on your current area by itself, zoomed out to street-area level, and you need to zoom in before "Use this spot" works. OpenFreeMap can then tell roughly where you are (to within a couple of kilometres) from the map tiles it sends for that area. Your position itself is never sent to us. [NEEDS REVIEW: listing map opens on the current area when permission is already granted, user decision 2026-11-02 after 4号's review; it opens zoomed out and needs a zoom-in before "Use this spot", owner decision D5 2026-11-03; the home map centres on the position rounded to 0.1 degrees, at zoom 10 or less, 2026-11-03 (components/area-map.tsx).]

New:

> - If you have said yes to location on this site, the Map tab on the home page opens centred on your area, rounded to about 11 km, and zoomed out far enough to show at least the nearest item, as the map shows it (its pin or its area); this is worked out in your browser. The map tile service (OpenFreeMap) can then tell your rough area from the map tiles it sends. In the same case, the map on the listing form opens on your current area by itself, zoomed out to street-area level, and you need to zoom in before "Use this spot" works. OpenFreeMap can then tell roughly where you are (to within a couple of kilometres) from the map tiles it sends for that area. Your position itself is never sent to us. [NEEDS REVIEW: listing map opens on the current area when permission is already granted, user decision 2026-11-02 after 4号's review; it opens zoomed out and needs a zoom-in before "Use this spot", owner decision D5 2026-11-03; the home map centres on the position rounded to 0.1 degrees, at zoom 10 or less, 2026-11-03 (components/area-map.tsx); since supabase/31 the nearest item is measured to the map's points, which are exact spots for a signed-in member (meCamera in components/area-map.tsx).]

**Change 7: "Location and maps" > Your device location, bullet 4 (privacy.md line 55)**

Old:

> - "Near me" on the map, the "Near you" row on the home page and the Nearest sort: your position stays in your browser and is never sent to us or stored. Your browser works out distances from the public approximate areas of listings already on the page: "Near you" shows up to 12 of the newest 120 listings whose area is within 50 km of you, nearest first; Nearest sorts the newest 60 that match, or every item in a map area you chose. When your position is known, lists of results open sorted by Nearest. When you tap "Near me", the map moves to your area, so the map tile service sees that area, as it does for any map view. The photos of the listings shown, and their pages if you hover over or tap one, load from our site as they do for any listing on screen, so which listings you were shown can hint at your rough area. [NEEDS REVIEW: Near you and Nearest as the default when a position is known, home location change 2026-11-03 (lib/location.ts, components/catalogue/home-shelves.tsx and sortable-grid.tsx); cards ordered by position do not load their pages ahead of time when they come into view.]

New:

> - "Near me" on the map, the "Near you" row on the home page and the Nearest sort: your position stays in your browser and is never sent to us or stored. Your browser works out distances from the public approximate areas of listings already on the page, also when you are signed in: "Near you" shows up to 12 of the newest 120 listings whose area is within 50 km of you, nearest first; Nearest sorts the newest 60 that match, or every item in a map area you chose. When your position is known, lists of results open sorted by Nearest. When you tap "Near me", the map moves to your area, so the map tile service sees that area, as it does for any map view. The photos of the listings shown, and their pages if you hover over or tap one, load from our site as they do for any listing on screen, so which listings you were shown can hint at your rough area. [NEEDS REVIEW: Near you and Nearest as the default when a position is known, home location change 2026-11-03 (lib/location.ts, components/catalogue/home-shelves.tsx and sortable-grid.tsx); cards ordered by position do not load their pages ahead of time when they come into view. Checked 2026-12-20 against supabase/31: Near you (places from items.approx in app/[locale]/page.tsx), Nearest and the distance badge (byDistance on approx in lib/location.ts) use the public areas for everyone; the Near me button moves the map to the position rounded to 0.1 degree (nearMeView in components/area-map.tsx) and uses no item points.]

**Change 8: "Location and maps" > Maps, bullet 2 (privacy.md line 60)**

Old:

> - Map tiles load only when you open the Map tab or a map link, and on the listing form while one of its maps is on screen: the meeting-place map (on a computer as soon as the form opens, on a phone at the meeting-place step) and, on a phone, the overview's preview of the public area, which is where editing a listing opens. Otherwise no map request is made, and the List tab shows the same items as text. [NEEDS REVIEW: checked on the G build 2026-11-03 (4号, network check); the phone overview case added after the G review (F14, components/list-form.tsx and components/listing/area-preview.tsx).]

New:

> - Map tiles load only when you open the Map tab or a map link; when you are signed in and open the page of an item whose exact spot you can see (its map loads with the page); and on the listing form while one of its maps is on screen: the meeting-place map (on a computer as soon as the form opens, on a phone at the meeting-place step) and, on a phone, the overview's preview of the public area, which is where editing a listing opens. Otherwise no map request is made, and the List tab shows the same items as text. [NEEDS REVIEW: checked on the G build 2026-11-03 (4号, network check); the phone overview case added after the G review (F14, components/list-form.tsx and components/listing/area-preview.tsx); the item page's map added with supabase/31 (components/item-spot-map.tsx), not covered by a network check yet.]

**Change 9: new bullet right after the one above (Maps, becomes bullet 3)**

Old: (none)

New:

> - When you are signed in, the map on an item page opens centred on that item's exact meeting spot, and on the home map you can zoom in to street level around the pins. The map tiles OpenFreeMap sends for those views tell it, together with your IP address, the area around the spot you are looking at: an area about two kilometres across or less. It doesn't get the exact point, the address or which listing it is. [NEEDS REVIEW: OpenFreeMap's tile description (tiles.openfreemap.org/planet, read 2026-12-20) has maxzoom 14, so closer views reuse zoom-14 tiles, about 2.4 km across at the equator and smaller towards the poles; the item page's map opens at zoom 16 on the spot (components/item-spot-map.tsx) and the home map goes to zoom 18 for exact spots (SPOT_MAX_ZOOM in components/area-map.tsx). Not covered by a network check yet.]

**Change 10: "Location and maps" > Maps, bullet 3 (privacy.md line 61)**

Old:

> - The map shows each item as an approximate area, grouped when several are close together. It never shows a meeting address or an exact point. Search words, the category and the Free and Ready to borrow filters apply to the map as they do to the list. If you tap "Search this area", the page address includes the edges of the visible map area, rounded to about half the visible width; page addresses are sent to our analytics without that part (see "Analytics and cookies"). A page address with those edges still reaches our hosting and database providers like any page request, and may appear in their logs. It holds the area you chose, not your position, and nothing adds it by itself. [NEEDS REVIEW: whether the hosting and database logs keep page addresses has not been checked.] [NEEDS REVIEW: based on map_points in supabase/23-item-locations.sql (applied), components/area-map.tsx and the bbox rounding in batch G.]

New:

> - On the map, a signed-in member sees each item as a pin at its exact meeting spot (as an approximate area if there is a block between them and the lender), and a visitor who is not signed in sees each item as an approximate area. Either way, items are grouped when several are close together, and the map never shows a meeting address. Search words, the category and the Free and Ready to borrow filters apply to the map as they do to the list. If you tap "Search this area", the page address includes the edges of the visible map area, rounded to about half the visible width; page addresses are sent to our analytics without that part (see "Analytics and cookies"). A page address with those edges still reaches our hosting and database providers like any page request, and may appear in their logs. It holds the area you chose, not your position, and nothing adds it by itself. [NEEDS REVIEW: whether the hosting and database logs keep page addresses has not been checked.] [NEEDS REVIEW: based on map_points in supabase/23-item-locations.sql (applied), item_spots in supabase/31-exact-spots.sql, components/area-map.tsx, components/catalogue/map-panel.tsx and the bbox rounding in batch G.]

**Change 11: "How we use it" (privacy.md line 97)**

Old:

> To run the site: show listings with their approximate areas and on the map, show listings near you first (worked out in your browser), manage queues and requests, give the meeting address to the borrower you approve, let members message each other, handle reports and blocks, and keep the site safe. [NEEDS REVIEW: meeting places added for batch G; listings near you added 2026-11-03; messages between any members and blocking added with the messages batch.]

New:

> To run the site: show listings with their approximate areas (to signed-in members, their exact meeting spots) and on the map, show listings near you first (worked out in your browser), manage queues and requests, give the meeting address to the borrower you approve, let members message each other, handle reports and blocks, and keep the site safe. [NEEDS REVIEW: meeting places added for batch G; listings near you added 2026-11-03; messages between any members and blocking added with the messages batch; exact meeting spots for signed-in members added with supabase/31.]

**Change 12: "Keeping and deleting data", Meeting addresses (privacy.md line 125)**

Old:

> *Meeting addresses:* when you change a meeting address, the old one is overwritten; no earlier versions are kept. The address is kept while a listing is taken down, and deleted when you delete the listing or your account. The borrower's copy is deleted when the item is returned (OK or damaged) or the request is declined or cancelled. The counters that limit address lookups keep your user ID for the day of the lookup and the next day, and are removed the next time the site uses its backup address service after that. [NEEDS REVIEW: based on the cascades and the loan_meeting_places trigger in supabase/23-item-locations.sql (applied), and geocode_usage.] [TO CONFIRM: how long Supabase backups keep deleted data.]

New:

> *Meeting addresses:* when you change a meeting place (the spot or its address), the old one is overwritten; no earlier versions are kept. The address is kept while a listing is taken down, and deleted when you delete the listing or your account. The borrower's copy is deleted when the item is returned (OK or damaged) or the request is declined or cancelled. The counters that limit address lookups keep your user ID for the day of the lookup and the next day, and are removed the next time the site uses its backup address service after that. [NEEDS REVIEW: based on the cascades and the loan_meeting_places trigger in supabase/23-item-locations.sql (applied), set_item_location (one item_locations row per listing, updated in place), and geocode_usage.] [TO CONFIRM: how long Supabase backups keep deleted data.]

**Change 13: "Your choices" (privacy.md line 129)**

Old:

> You can edit your profile and listings in the app, including a listing's meeting address and whether it shows a wider area, and delete your account at any time. You can block a member from their profile or from your conversation with them, and unblock them in Account settings. You can refuse location access, or turn it off again in your browser or device settings. If the home page has stopped asking and you want it to ask again, tap "Near me" or "Nearest" and allow location, or clear this site's data in your browser. [NEEDS REVIEW: meeting address and location choices added for batch G; asking again added 2026-11-03; blocking added with the messages batch.] For other questions about your data, contact us at [contact email].

New:

> You can edit your profile and listings in the app, including a listing's meeting place (the spot and its address) and whether it shows a wider area to people who see the area instead of the spot, and delete your account at any time. You can block a member from their profile or from your conversation with them, and unblock them in Account settings. You can refuse location access, or turn it off again in your browser or device settings. If the home page has stopped asking and you want it to ask again, tap "Near me" or "Nearest" and allow location, or clear this site's data in your browser. [NEEDS REVIEW: meeting address and location choices added for batch G; asking again added 2026-11-03; blocking added with the messages batch.] For other questions about your data, contact us at [contact email].

**Added after the 13 changes (privacy.md line 55 as it is now; approved by the owner 2026-12-21; in all 12 languages the same day) [shipped in phase 1, where it was line 54]**

Old: (none)

New, right after "The map tile service (OpenFreeMap) can then tell your rough area from the map tiles it sends.":

> On a computer, the list beside the map also asks our site for the cards of the items in view, so our site can tell which items your map shows, and from that your rough area.

Markers corrected at the same time (4号; shipped in phase 1, except the line 62 path, which belongs to change 9 and comes with phase 2): supabase/26 and 27 now say "applied" (lines 19, 20, 21, 39, 41, 49 and 123), and the zoom-16 source on line 62 is START_ZOOM in components/spot-map.tsx. Line 123 also says now that supabase/05 and 13 have been run (APPLY-ORDER.md: 01 to 16 are applied).

**Added for phase 2 (approved by the owner 2026-12-25; privacy.md line 63 of the phase 2 page, line 61 of the phase 1 page)**

Since phase 1 the Map tab asks our site for its data with /api/map-view, whose query is the page's own (q, category, free, ready, bbox) plus the page language (MapLoader in components/catalogue/map-view.tsx), so that request's address reaches the hosting provider like a page address. Translated the same day in all 11 languages (machine-assisted).

Old:

> A page address with those edges still reaches our hosting and database providers like any page request, and may appear in their logs. It holds the area you chose, not your position, and nothing adds it by itself. [NEEDS REVIEW: whether the hosting and database logs keep page addresses has not been checked.]

New:

> A page address with those edges still reaches our hosting and database providers like any page request, and may appear in their logs. So does the address of the request the map sends to our site for its items, which carries the same edges, search words and filters. Each holds the area you chose, not your position, and nothing adds it by itself. [NEEDS REVIEW: whether the hosting and database logs keep page addresses and the map's requests has not been checked; the map's request is /api/map-view with the page's own query plus the page language (MapLoader in components/catalogue/map-view.tsx, app/api/map-view/route.ts).]

### 42.6 Other places that promised a rough area, and a notice to lenders (approved by the owner 2026-12-21) [phase 2]

**Live UI strings (approved 2026-12-21; 1号 changes the code, 5号 then translates the new keys, and the old ones are retired):**

- **(A) Listing form helper right above the meeting-place map** (components/list-form.tsx:833; 37.1 "Helper under the step title or field name"). Old: "Where you'll hand it over: a library, a park entrance or your door. Others only see the rough area until you approve a request." It is no longer true and contradicts the caption under the same map (42.3). New: "Where you'll hand it over: a library, a park entrance or your door. Signed-in members see this exact spot. Only the borrower you approve gets the address."
- **(B) Helper under the wider-area checkbox** (components/listing/address-field.tsx:849; 37.1). Old: "Others can see the areas of all your listings on your profile." ("Others" is unclear now that members see the spot; what the profile shows is each listing's area name, on its card, to anyone.) New: "Anyone can see the area names of your listings on your profile." (Without "all": the profile lists only listings that aren't taken down.)
- **(C) Caption of the overview's preview** (components/listing/area-preview.tsx; today the 42.3 caption, which mentions "the pin" on a still map that shows only the shaded area). New, for the preview only: "This shaded area is what visitors who aren't signed in see. Signed-in members see your exact spot." The 42.3 caption stays under the address step's map, which does show the pin.

**"What's new", split on 2026-12-24 (owner).** Phase 1: the group "A bigger map" in section 26, shipped 2026-12-25. Phase 2: the group below, also in section 26 (approved 2026-12-24; also the notice to existing lenders):

- Heading: Exact meeting spots
- Signed in, you now see each item's exact meeting spot on the map and on its page. Visitors who aren't signed in still see only a rough area.
- Lending something? Signed-in members now see the exact meeting spot of your listings, including the ones you listed before. Members you've blocked, or who blocked you, see only the rough area.
- If you'd rather not show your door, edit the listing and move its meeting spot to a public place, like a library or a park entrance.

**"What's new" entry for this batch, as approved before the split; replaced by the two groups above** (approved 2026-12-21; also the notice to existing lenders; in content/changelog.ts with the date 2026-12-21, which 3号 may move to the real ship date at release; also in section 26; changelog strings are dictionary keys, translated like the rest):

- Heading: Exact meeting spots, and a bigger map
- The map now fills the screen. On a computer, the list beside it shows the items in view as you move the map.
- Signed in, you now see each item's exact meeting spot on the map and on its page. Visitors who aren't signed in still see only a rough area.
- Lending something? Signed-in members now see the exact meeting spot of your listings, including the ones you listed before. Members you've blocked, or who blocked you, see only the rough area.
- If you'd rather not show your door, edit the listing and move its meeting spot to a public place, like a library or a park entrance.
- The map's colours now follow the site's, and more streets and paths show when you zoom in.

**Other places:**

1. **"What's new" entries of 2026-11-04** (content/changelog.ts:53, :54 and :79; section 26): "Others see only a rough area until you approve their request.", "The map shows items by rough area." and "Others only see the rough area." They were true on that date. Proposal: leave the dated entries as they are; the new entry above tells people what changed.
2. **The 11 translated privacy pages** (content/legal/<code>/privacy.md and docs/legal-drafts/<code>/privacy.md, lines 37, 46 to 48, 54, 55, 60, 61, 97, 125 and 129 in each; docs/copy-<code>.md section 15): the same promises in every language. Done with 42.5 on 2026-12-21.
3. **Blocking** (settled by the owner on 2026-12-20: a block either way hides the spot; supabase/31 checks it). The block dialog (section 39: "...that loan is cancelled and your meeting address stops showing.") is about the written address and stays true; no change.
4. **No change needed, still true:** the item page's "The lender shares the exact address after approving your request." and the request form's "Meeting area: {area}. You get the exact address when {lender} approves." (the written address); the item page caption "The pin is the exact meeting spot. Only signed-in members see it." (42.2); "About {distance} away (rough area)" (worked out from the public areas); terms (content/legal/en/terms.md has no location promises); docs/map-plan.md (a superseded, dated plan) and the review notes in section 39 (dated records). There are no FAQ, help or how-it-works pages (content/ holds only the legal pages and the changelog).

## 43. Rename to Lanaut (owner, 2026-12-25)

Source: the owner on 2026-12-25, through the coordinator: "正式改名为lanaut" (rename the site to Lanaut, for real) and "将所有的arcade用语删掉" (remove all arcade wording). This replaces the cancellation of 2026-12-24. The owner's option answers:
- The name is Lanaut: one word, capital L, no å. The logo keeps its "Låna ut" letterforms, but the site's text always says Lanaut. The name is not translated in any of the 12 languages.
- Unchanged: the domain project-arcade.ricebarrel.com, the sender address no-reply@project-arcade.ricebarrel.com, the repo, the cookie names, and the Vercel and Supabase project names.
- It ships as its own release, after phase 2 of the map batch.

### 43.1 Changed strings

Each one is a dictionary key: the old key is retired and the new one is translated in the 11 dictionaries.

- **Sign-up page title** (16d, 17.2; app/[locale]/signup/page.tsx): "Join the arcade" becomes "Join Lanaut". Approved by the owner 2026-12-25.
- **Report sent** (9, 39.7; components/report-button.tsx): "Report sent. Thanks for helping keep the arcade friendly." becomes "Report sent. Thanks for helping keep Lanaut friendly." Approved by the owner 2026-12-25.
- **Safety line at the top of a new conversation** (39.2; components/messages/conversation-start.tsx): "Nobody from project-arcade will ask for your password or a payment here. The site takes no payments." becomes "Nobody from Lanaut will ask for your password or a payment here. The site takes no payments." Only the name changes.
- **What's new, 2026-10-19, "A new name"** (section 26; content/changelog.ts): "The site is now called project-arcade and carries a pre-alpha tag." becomes "The site got a new name and a pre-alpha tag." The heading stays. Approved by the owner 2026-12-25 (43.3 (b)).
- **What's new, new group** (section 26; content/changelog.ts): heading "A new name: Lanaut", with "The site is now called Lanaut, with a new logo." and "The web address stays the same, and so do your account, listings, queues and messages." Approved by the owner 2026-12-25 (43.3 (a)).
- The five strings that use {site} (18.1, 19, 25, 26 and the non-profit line) change through SITE_NAME in lib/site.ts (1号). Their keys stay. In Korean, two values put 는 straight after {site}, which only fits a name read with a final vowel. They are reworded so that only 에서 follows {site} (docs/copy-ko.md has the same wording).
- Not in the code, changed in this file only: the account-deleted line (16b, 17.7), "Thanks for being part of the arcade." becomes "Thanks for being part of Lanaut."; the alpha notices (section 1); the Discord copy (section 20; the live Discord server is 8号's); and the illustration briefs in sections 14 and 18.1, which described an arcade cabinet while the drawings show a lending counter (components/illustrations/hero.tsx, reused on onboarding screen 1). The briefs now describe the drawings; no drawing changes. The same day, the Step 3 (Borrow) brief and onboarding screen 3's brief, which still showed two hands, were matched to components/illustrations/step-borrow.tsx and onboarding.tsx (no drawing has hands), and then every other brief there (Steps 1, 2 and 4, Empty catalogue, Empty queue, onboarding screen 2) to its drawing.

### 43.2 Unchanged on purpose

- project-arcade.ricebarrel.com and no-reply@project-arcade.ricebarrel.com, wherever they appear (the privacy page, 16c, 17.3).
- Internal names: session names such as 1号 (project-arcade-46), and backup paths.
- In the translations: translator notes that mention the arcade only to explain a tone choice (the tagline's "Repeat", the queue verb).
- The privacy pages and the terms: they never name the site, only the sender address.

### 43.3 What's new (APPROVED by the owner 2026-12-25)

**(a) New group** (dated 2026-12-25, as in content/changelog.ts; 3号 changes the date at release if the release comes later; in section 26)
- Heading: A new name: Lanaut
- The site is now called Lanaut, with a new logo.
- The web address stays the same, and so do your account, listings, queues and messages.

**(b) The 2026-10-19 group "A new name"**: the heading stays, and its first bullet, "The site is now called project-arcade and carries a pre-alpha tag.", becomes "The site got a new name and a pre-alpha tag." (section 26; section 29's note on this line updated to match).

### 43.4 Translations

Lanaut stays as is in all 12 languages. The new keys' translations, the What's new ones included, went to 1号 as a file on 2026-12-25 (machine-assisted, not reviewed by a native speaker). docs/copy-<code>.md carry the same text. Choices: zh and zh-hant 加入 Lanaut; ja Lanautに参加; ko Lanaut에 가입하기, with Korean sentences built so that no particle depends on how the name is read; pt uses the masculine article (o Lanaut, do Lanaut); ru leaves the name undeclined. The brand rule in docs/i18n.md (Style) names Lanaut since the same day.
- Also on 2026-12-25 (coordinator, documents only): section 26 of the 11 copy docs got the groups it was missing, from the 2026-11-04 first group (Meeting places, a map and items near you) up to phase 2's Exact meeting spots, in the order and with the dates of this file. The wording is the dictionaries' word for word (8f07d05; phase 2's bullets from 1号's frozen dictionaries of 2026-12-21 and its heading from the phase 2 text v2), nothing newly translated; phase 2's group is marked as shipping with phase 2. Every brief in sections 14 and 18.1 now matches its drawing, in all 12 languages. And the header of the 2026-11-04 Lending group in the 11 copy docs lost its old note "placeholder date, set at release": that group shipped on 2026-11-04, as this file and content/changelog.ts say.
