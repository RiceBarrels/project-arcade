import { msg } from "@/i18n/msg";

// The public "What's new" page (app/[locale]/changelog). Copy: docs/copy-en.md
// section 26: add entries there first, then here. Newest group first; groups
// from the same day keep this order. Every string is a msg() key, translated
// in i18n/messages/ like the rest of the site.

export interface Release {
  /** YYYY-MM-DD (UTC), shown in the visitor's language; null = not released yet ("Coming soon"). */
  date: string | null;
  heading: string;
  bullets: readonly string[];
}

export const CHANGELOG: readonly Release[] = [
  {
    // The rename to Lanaut (docs/copy-en.md sections 26 and 43; owner-approved 2026-12-25): dated today; 3号 sets
    // the real ship date at release. The web address stays (second bullet).
    date: "2026-12-25",
    heading: msg("A new name: Lanaut"),
    bullets: [
      msg("The site is now called Lanaut, with a new logo."),
      msg("The web address stays the same, and so do your account, listings, queues and messages."),
    ],
  },
  {
    // The map batch, phase 2 (exact meeting spots, with supabase/31; docs/copy-en.md sections 26 and 42.6; heading
    // owner-approved 2026-12-24, bullets 2026-12-21): dated today; 3号 moves it to the real ship date at release.
    // Also the notice to existing lenders (second bullet).
    date: "2026-12-25",
    heading: msg("Exact meeting spots"),
    bullets: [
      msg("Signed in, you now see each item's exact meeting spot on the map and on its page. Visitors who aren't signed in still see only a rough area."),
      msg("Lending something? Signed-in members now see the exact meeting spot of your listings, including the ones you listed before. Members you've blocked, or who blocked you, see only the rough area."),
      msg("If you'd rather not show your door, edit the listing and move its meeting spot to a public place, like a library or a park entrance."),
    ],
  },
  {
    // The map batch, phase 1 (the map interface; owner-approved 2026-12-24), shipped 2026-12-25 in commit 8f07d05.
    date: "2026-12-25",
    heading: msg("A bigger map"),
    bullets: [
      msg("The map now fills the screen. On a computer, the list beside it shows the items in view as you move the map."),
      msg("The map's colours now follow the site's, and more streets and paths show when you zoom in."),
      msg("Switching between List and Map now slides, and the map keeps its place when you switch back."),
    ],
  },
  {
    // The sign-in batch (docs/copy-en.md sections 26 and 41), commit 3a2ea1d, deployed 2026-11-12 (3号's check on
    // GitHub; 3号 confirms it with the Vercel CLI before the next release).
    date: "2026-11-12",
    heading: msg("Sign in step by step, and a new Me button"),
    bullets: [
      msg("Signing in and signing up now ask one thing per screen. Tap Back or swipe back to change an answer."),
      msg("On a phone, Me is now a round button in the top bar, and the bottom bar has three tabs."),
      msg("Switching tabs on a phone now fades from one page to the next."),
      msg("While you're signed in, item pages and your Me, Lending and Queue pages show what you saw last time, dimmed, while they load. That copy stays on your device and is cleared when you sign out."),
    ],
  },
  {
    // The messages release, shipped 2026-11-06 (docs/copy-en.md section 26).
    date: "2026-11-06",
    heading: msg("Chat with any member"),
    bullets: [
      msg("You can now message any member from their profile. The two of you share one chat for everything."),
      msg("Requests, approvals, handoffs and returns now show up in that chat as cards you answer with a tap."),
      msg("You can block a member from their profile or your chat, and report a message."),
      msg("A badge on Messages shows how many chats need your attention."),
    ],
  },
  {
    // Shipped with the entry above; same date (docs/copy-en.md section 26).
    date: "2026-11-06",
    heading: msg("A cleaner look, and settings in new places"),
    bullets: [
      msg("The site has a cleaner look, with fewer borders and boxes."),
      msg("Settings is now called Account settings. Appearance moved to the Me page, or the menu under your name on a computer."),
      msg("The Language page shows each language in its own name and in yours, and asks before it switches."),
      msg("On a phone, Back now takes you to where you were on the page."),
    ],
  },
  {
    date: "2026-11-04",
    heading: msg("Meeting places, a map and items near you"),
    bullets: [
      msg("Every listing now has a meeting place. Move the map under the pin, tap Use this spot, then add the house number if it helps. Others see only a rough area until you approve their request."),
      msg("The map shows items by rough area. If you allow location, it opens on your area, and a new Near you row on the home page shows items close by."),
      msg("The home page now asks for your location when it opens. Say no and everything else still works. Your location stays on your device."),
      msg("When your location is known, lists of results open sorted by Nearest, and each card shows about how far away it is."),
      msg("On a phone, listing an item now goes one question at a time, with a check of everything at the end. Tap Back or swipe back to change an answer."),
      msg("You can cancel your own request until the item is handed over."),
    ],
  },
  {
    // Shipped with the entry above (docs/copy-en.md section 26: the real ship date at release).
    date: "2026-11-04",
    heading: msg("A new Lending page and return times"),
    bullets: [
      msg("There is a new Lending page. It shows what is ready to hand over, what is out on loan, and your listings."),
      msg("You can now edit a listing after you publish it, including its photos."),
      msg("Every loan now has a return time. The lender proposes it when approving, and the borrower accepts it or suggests another. Either of you can propose a new time later."),
      msg("Requests now open as a conversation, and you answer them there. Typing opens once the lender approves."),
    ],
  },
  {
    date: "2026-11-04",
    heading: msg("Now in alpha: lend and borrow for real"),
    bullets: [
      msg("The site is now in alpha: listing, requests, queues, messages, returns and reports now really work. Expect a few rough edges."),
      msg("List your gear with photos. Location details are removed from photos before they are uploaded."),
      msg("Lenders can now approve, decline and hand items over, and take down, relist or delete their listings."),
      msg("There's a map of the items, and when you list gear you add a meeting place. Others only see the rough area."),
      msg("The language switcher now opens a menu that works the same on every device."),
    ],
  },
  {
    // Shipped 2026-10-23 together with SITE_ACCESS_PASSWORD (docs/copy-en.md section 26).
    date: "2026-10-23",
    heading: msg("Private beta access"),
    bullets: [
      msg("During the private beta, visitors enter an access password before they can see the site."),
      msg("You only need to enter it once on each device for a while."),
    ],
  },
  {
    date: "2026-10-22",
    heading: msg("Dark mode and Japanese"),
    bullets: [
      msg("Choose a System, Light or Dark theme with the theme button or in your settings."),
      msg("The site is now also in Japanese, so it comes in 12 languages."),
      msg("The site stays out of search engines while we are in alpha."),
      msg("The check-your-email page now tells you which address our emails come from."),
      msg("When you delete your account, typing DELETE now also works with full-width letters."),
    ],
  },
  {
    date: "2026-10-20",
    heading: msg("More languages and legal pages"),
    bullets: [
      msg("The site now comes in 11 languages, with a language switcher."),
      msg("The terms and privacy pages are now available in every language, as unofficial translations of the English text."),
      msg("Choosing photos for a listing now uses a button in your own language."),
      msg("We now count visits in a basic, anonymous way, with no advertising cookies."),
    ],
  },
  {
    date: "2026-10-20",
    heading: msg("Made for phones"),
    bullets: [
      msg("A bottom bar and a back bar make the site easier to use on a phone."),
      msg("You can add the site to your home screen like an app."),
      msg("New icons and a new browser tab icon."),
      msg("A Send feedback link lets you report a bug or share an idea."),
      msg("Short welcome screens explain how the site works the first time you sign in."),
      msg("You can turn tap vibration on or off in your settings."),
    ],
  },
  {
    date: "2026-10-19",
    heading: msg("A new name"),
    bullets: [
      msg("The site got a new name and a pre-alpha tag."),
      msg("Messages between a borrower and a lender can now be sent."),
      msg("Passwords now need at least 8 characters."),
      msg("Redrawn home page and browse illustrations."),
    ],
  },
  {
    date: "2026-10-19",
    heading: msg("The first version"),
    bullets: [
      msg("Browse gear that people in your community are willing to lend."),
      msg("List your own gear for free or for a small fee, with a damage price."),
      msg("Join a queue for an item you would like to borrow."),
      msg("Lenders approve requests, and each loan has its own conversation."),
      msg("Profiles show a display name and city."),
      msg("You can report an item or a person."),
    ],
  },
];
