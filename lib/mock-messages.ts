import type {
  BlockedMember,
  CardKind,
  CardLoan,
  CardOffer,
  CardOutcome,
  ConversationPage,
  ConversationSummary,
  ConversationView,
  FeedPage,
  LoanCard,
  MeetingInfo,
  NewConversationView,
  Person,
  SendState,
  StartState,
  TimelineItem,
  UnreadSummary,
} from "@/components/messages/types";
import type { ItemStatus, LoanStatus, QueueStatus } from "@/lib/domain";

// Sample chat for /<locale>/messages/preview. Fictional people and items, no
// contact details.

const LENDER = { id: "00000000-0000-4000-8000-00000000a001", display_name: "Rosa" };
const BORROWER_ID = "00000000-0000-4000-8000-00000000b002";

// =============================================================================
// Chats with loan cards (docs/messages-plan.md 3.10): /<locale>/messages/preview
// shows every card kind in every state. Fictional people, items and address;
// no contact details, no emoji. Times are relative to `now`, so the time-based
// states (undo window, damage wait, 48-hour offer, passed times) always show.
//   ?as=lender|borrower  the viewer is Rosa (lender, queue owner) or Sam (borrower, waiter)
//   ?state=ok|you_blocked|unavailable|deleted|adult_only  the composer notice
// =============================================================================

export const PREVIEW_CONVERSATION_ID = "preview";
export type PreviewRole = "lender" | "borrower";

const ROSA: Person = LENDER;
const SAM: Person = { id: BORROWER_ID, display_name: "Sam" };
const PREVIEW_ADDRESS = "1 Sample Lane, Exampleton";
const PREVIEW_ADDRESS_NEW = "24 Example Road, Exampleton";
const HOUR = 3_600_000;

/** Fixed fake ids: 00000000-0000-4000-8000-<kind><n>. */
const fakeId = (kind: number, n: number) =>
  `00000000-0000-4000-8000-${kind.toString(16).padStart(4, "0")}${n.toString(16).padStart(8, "0")}`;

interface FxItem {
  id: string;
  title: string;
  category: string;
  price: number;
  waived?: boolean;
  /** The listing's status now (defaults from the loan). */
  status?: ItemStatus;
}

let fxItemCount = 0;
const fxItem = (title: string, category: string, price: number, extra: Partial<FxItem> = {}): FxItem => ({
  id: fakeId(0x1, ++fxItemCount),
  title,
  category,
  price,
  ...extra,
});

// Fictional items, one per scenario (one active loan per item, as in the database).
const IT = {
  popcorn: fxItem("Popcorn maker", "kitchen", 25),
  pasta: fxItem("Pasta machine", "kitchen", 30),
  cardTable: fxItem("Card table", "party", 20),
  ukulele: fxItem("Ukulele", "music", 40),
  waffle: fxItem("Waffle iron", "kitchen", 25),
  iceCream: fxItem("Ice cream maker", "kitchen", 35),
  chairs: fxItem("Folding chairs, set of four", "party", 40),
  level: fxItem("Spirit level", "hand-tools", 10, { waived: true }),
  bikePump: fxItem("Bike pump", "sports", 15),
  karaoke: fxItem("Karaoke microphone", "party", 30),
  croquet: fxItem("Croquet set", "sports", 30),
  fondue: fxItem("Fondue pot", "kitchen", 20),
  bocce: fxItem("Bocce set", "sports", 25),
  paddle: fxItem("Kayak paddle", "sports", 45),
  chess: fxItem("Chess set", "games", 15),
  projector: fxItem("Projector screen", "party", 50),
  blanket: fxItem("Picnic blanket", "camping", 0, { waived: true }),
  lights: fxItem("Party string lights", "party", 20),
  drumPad: fxItem("Drum practice pad", "music", 20),
  speaker: fxItem("Portable speaker", "party", 45),
  saw: fxItem("Hand saw", "hand-tools", 15),
  stove: fxItem("Camp stove", "camping", 35),
  tripod: fxItem("Camera tripod", "cameras", 30),
  lantern: fxItem("Camping lantern", "camping", 15),
  badminton: fxItem("Badminton set", "sports", 20),
  tent: fxItem("Two-person dome tent", "camping", 80),
  camera: fxItem("Instant camera", "cameras", 60, { status: "on_loan" }),
  snorkel: fxItem("Snorkel set", "sports", 25, { status: "hidden" }),
  hammock: fxItem("Camping hammock", "camping", 30, { status: "available" }),
  ringLight: fxItem("Ring light", "cameras", 25, { status: "hidden" }),
  campTable: fxItem("Folding camp table", "camping", 35, { status: "available" }),
  guitar: fxItem("Acoustic guitar", "music", 120),
  mixer: fxItem("Stand mixer", "kitchen", 90),
};

// Older chat history (the "Show earlier messages" pages).
const HISTORY_LINES = [
  "Hi Sam, thanks for bringing the cooler back so clean.",
  "No problem. It kept everything cold all weekend.",
  "Glad it worked out. Was the lake busy?",
  "Quiet on Saturday, busy on Sunday afternoon.",
  "Good to know for next time.",
  "Do you still have the badminton net?",
  "I do, it's in the garage. Let me check the poles.",
  "Thanks, no rush at all.",
  "Both poles are there. One clip is a bit loose but it holds.",
  "That's fine. Maybe next month.",
  "Sure, just ask when you're ready.",
  "Will do. Have a good week.",
  "You too.",
  "Hi Rosa, are you around the library on Thursday?",
  "Only in the evening, after six.",
  "That works, I'll be there for the reading group.",
  "Great, I can bring the board game you asked about.",
  "Perfect, thank you.",
  "It has all the pieces, I counted them last time.",
  "See you Thursday then.",
];

interface Built {
  items: TimelineItem[];
  loans: Record<string, CardLoan>;
  offers: Record<string, CardOffer>;
  meeting: Record<string, MeetingInfo>;
  /** seq of the first item of the opening window. */
  windowStart: number;
  lastReadSeq: number;
  newestSeq: number;
}

/** The whole sample chat, Rosa lending to Sam, built fresh for `now` (deterministic for a given now). */
function buildPreview(now: number, as: PreviewRole): Built {
  const viewer = as === "lender" ? ROSA : SAM;
  const iso = (ms: number) => new Date(ms).toISOString();
  const ago = (hours: number) => iso(now - hours * HOUR);
  const ahead = (hours: number) => iso(now + hours * HOUR);
  let seq = 0;
  let n = 0;
  const items: TimelineItem[] = [];
  const loans: Record<string, CardLoan> = {};
  const offers: Record<string, CardOffer> = {};
  const meeting: Record<string, MeetingInfo> = {};

  const text = (from: Person, body: string, hoursAgo: number) => {
    items.push({
      type: "text",
      message: {
        id: fakeId(0xe, ++n),
        conversation_id: PREVIEW_CONVERSATION_ID,
        seq: ++seq,
        sender_id: from.id,
        body,
        loan_id: null,
        client_id: null,
        created_at: ago(hoursAgo),
        removed: false,
      },
    });
  };

  const post = (
    kind: CardKind,
    item: FxItem,
    from: Person | null,
    hoursAgo: number,
    target: { loan?: string; entry?: string; dueAt?: string } = {},
  ): LoanCard => {
    const card: LoanCard = {
      id: fakeId(0xc, ++n),
      conversation_id: PREVIEW_CONVERSATION_ID,
      seq: ++seq,
      changed_seq: null,
      kind,
      loan_id: target.loan ?? null,
      queue_entry_id: target.entry ?? null,
      item_id: item.id,
      item_title: item.title,
      from_id: from?.id ?? null,
      due_at: target.dueAt ?? null,
      outcome: null,
      outcome_by: null,
      outcome_at: null,
      created_at: ago(hoursAgo),
    };
    items.push({ type: "card", card });
    return card;
  };
  const lock = (card: LoanCard, outcome: CardOutcome, by: Person | null, hoursAgo: number) => {
    card.outcome = outcome;
    card.outcome_by = by?.id ?? null;
    card.outcome_at = ago(hoursAgo);
    card.changed_seq = ++seq;
  };

  const loan = (item: FxItem, status: LoanStatus, fields: Partial<CardLoan> = {}) => {
    const id = fakeId(0xd, ++n);
    const out = status === "approved" || status === "handed_off";
    loans[id] = {
      id,
      status,
      lender_id: ROSA.id,
      borrower_id: SAM.id,
      item_id: item.id,
      item_title: item.title,
      item_category: item.category,
      item_status: item.status ?? (out ? "on_loan" : "available"),
      item_currency: "USD",
      damage_price: item.price,
      damage_waived: item.waived ?? false,
      due_at: null,
      due_agreed_at: null,
      due_proposal_at: null,
      due_proposed_by: null,
      approved_at: null,
      handed_off_at: null,
      handed_off_by: null,
      borrower_returned_at: null,
      damage_note: null,
      undone_by: [],
      return_marked: false,
      ...fields,
    };
    return id;
  };
  const place = (loanId: string, info: Partial<MeetingInfo>) => {
    // Lender-only facts are never sent to the borrower.
    const lender = as === "lender";
    const listingAddressChanged = lender && (info.listingAddressChanged ?? false);
    const canShare = lender && (info.canShare ?? false);
    meeting[loanId] = {
      address: info.address ?? null,
      acceptShares: lender ? (info.acceptShares ?? null) : null,
      listingAddressChanged,
      canShare,
      // What sharing would copy: the listing's address now (the sample uses one new address for both cases).
      shareAddress: listingAddressChanged || canShare ? PREVIEW_ADDRESS_NEW : null,
    };
  };
  const offer = (item: FxItem, status: QueueStatus, offeredHoursAgo: number) => {
    const id = fakeId(0xf, ++n);
    const hidden = item.status === "hidden";
    offers[id] = {
      entry_id: id,
      status,
      offered_at: ago(offeredHoursAgo),
      user_id: SAM.id,
      owner_id: ROSA.id,
      // A taken-down item is unreadable for the waiter (D39); the owner still sees it.
      item:
        hidden && as === "borrower"
          ? null
          : {
              id: item.id,
              title: item.title,
              status: item.status ?? "available",
              category: item.category,
              currency: "USD",
              damage_price: item.price,
              damage_waived: item.waived ?? false,
            },
    };
    return id;
  };

  /** request -> approved, with the lender's first return-time card (dueIn hours from now). */
  const approve = (item: FxItem, loanId: string, at: number, dueIn: number | null) => {
    const req = post("request", item, SAM, at, { loan: loanId });
    lock(req, "approved", ROSA, at - 0.2);
    const rt = dueIn === null ? null : post("return_time", item, ROSA, at - 0.2, { loan: loanId, dueAt: ahead(dueIn) });
    const appr = post("approved", item, ROSA, at - 0.2, { loan: loanId });
    return { rt, appr };
  };

  // ---- Older history: 120 texts from 30 days ago up to 3 days ago ---------------------------------
  for (let i = 0; i < 120; i++) {
    const hoursAgo = 30 * 24 - i * 5.4;
    text(i % 3 === 1 ? SAM : ROSA, HISTORY_LINES[i % HISTORY_LINES.length], hoursAgo);
  }
  const windowStart = seq - 9;

  // ---- Day 1: finished and closed cards -----------------------------------------------------------
  text(SAM, "Hi Rosa, I saw you added a few kitchen things. Could I try some of them?", 74.5);
  text(ROSA, "Of course. Ask for whatever you like.", 74.4);

  const popcorn = post("queue_offer", IT.popcorn, ROSA, 74, { entry: offer(IT.popcorn, "expired", 74) });
  lock(popcorn, "expired", null, 72);

  post("queue_offer", IT.pasta, ROSA, 70, { entry: offer(IT.pasta, "offered", 70) });

  const cardTable = loan(IT.cardTable, "cancelled");
  lock(post("request", IT.cardTable, SAM, 69, { loan: cardTable }), "closed", null, 68);

  const ukulele = loan(IT.ukulele, "declined");
  lock(post("request", IT.ukulele, SAM, 67, { loan: ukulele }), "declined", ROSA, 66);
  text(ROSA, "Sorry, the ukulele is promised to my niece this month.", 65.9);

  const waffle = loan(IT.waffle, "cancelled");
  lock(post("request", IT.waffle, SAM, 65, { loan: waffle }), "withdrawn", SAM, 64);

  {
    const id = loan(IT.iceCream, "returned", { approved_at: ago(62.8), handed_off_at: ago(62), handed_off_by: SAM.id, return_marked: true, due_at: ago(40), due_agreed_at: ago(62.5) });
    const { rt, appr } = approve(IT.iceCream, id, 63, -40);
    lock(rt!, "agreed", SAM, 62.5);
    lock(appr, "picked_up", SAM, 62);
    const out = post("out", IT.iceCream, SAM, 62, { loan: id });
    lock(out, "brought_back", SAM, 61);
    lock(post("return_check", IT.iceCream, SAM, 61, { loan: id }), "returned_ok", ROSA, 60.5);
  }
  {
    const id = loan(IT.chairs, "damaged", {
      approved_at: ago(59.8),
      handed_off_at: ago(59),
      handed_off_by: ROSA.id,
      return_marked: true,
      due_at: ago(50),
      due_agreed_at: ago(59.6),
      damage_note: "One leg is bent and the seat fabric of another chair is torn.",
    });
    const { rt, appr } = approve(IT.chairs, id, 60, -50);
    lock(rt!, "agreed", SAM, 59.6);
    lock(appr, "handed_off", ROSA, 59);
    lock(post("out", IT.chairs, ROSA, 59, { loan: id }), "brought_back", SAM, 57);
    lock(post("return_check", IT.chairs, SAM, 57, { loan: id }), "damaged", ROSA, 56);
  }
  {
    const id = loan(IT.level, "returned", { approved_at: ago(54.8), handed_off_at: ago(54), handed_off_by: SAM.id, due_at: ago(30), due_agreed_at: ago(54.6) });
    const { rt, appr } = approve(IT.level, id, 55, -30);
    lock(rt!, "agreed", SAM, 54.6);
    lock(appr, "picked_up", SAM, 54);
    lock(post("out", IT.level, SAM, 54, { loan: id }), "returned_ok", ROSA, 52);
  }
  lock(post("queue_offer", IT.bikePump, ROSA, 52, { entry: offer(IT.bikePump, "cancelled", 52) }), "passed", SAM, 51.5);
  lock(post("queue_offer", IT.karaoke, ROSA, 51, { entry: offer(IT.karaoke, "expired", 51) }), "skipped", ROSA, 50.5);
  {
    const id = loan(IT.croquet, "cancelled", { approved_at: ago(49.8) });
    const { rt, appr } = approve(IT.croquet, id, 50, 20);
    lock(rt!, "closed", null, 49);
    lock(appr, "cancelled", SAM, 49);
  }
  {
    const id = loan(IT.fondue, "cancelled", { approved_at: ago(48.3), due_at: ahead(10), due_agreed_at: ago(48.2) });
    const { rt, appr } = approve(IT.fondue, id, 48.5, 10);
    lock(rt!, "agreed", SAM, 48.2);
    lock(appr, "cancelled", ROSA, 47.5);
  }
  {
    const id = loan(IT.bocce, "cancelled", { approved_at: ago(46.8) });
    const { rt, appr } = approve(IT.bocce, id, 47, 30);
    lock(rt!, "closed", null, 46);
    lock(appr, "cancelled", null, 46);
  }
  {
    // F2(2): the lender blocked, then the borrower said they didn't get it; the loan ended, the handoff stays on record.
    const id = loan(IT.paddle, "cancelled", { approved_at: ago(44.8), handed_off_at: ago(44), handed_off_by: ROSA.id, undone_by: [SAM.id], due_at: ahead(20), due_agreed_at: ago(44.6) });
    const { rt, appr } = approve(IT.paddle, id, 45, 20);
    lock(rt!, "agreed", SAM, 44.6);
    lock(appr, "handed_off", ROSA, 44);
    lock(post("out", IT.paddle, ROSA, 44, { loan: id }), "undone_blocked", SAM, 43);
  }
  lock(post("queue_offer", IT.chess, ROSA, 42, { entry: offer(IT.chess, "expired", 42) }), "closed", null, 41);

  // ---- Day 2: loans in progress -------------------------------------------------------------------
  text(SAM, "The projector screen worked great for the film night.", 40.5);
  {
    const id = loan(IT.projector, "handed_off", { approved_at: ago(39.8), handed_off_at: ago(39), handed_off_by: SAM.id, due_at: ago(10), due_agreed_at: ago(39.6) });
    const { rt, appr } = approve(IT.projector, id, 40, -10);
    lock(rt!, "agreed", SAM, 39.6);
    lock(appr, "picked_up", SAM, 39);
    post("out", IT.projector, SAM, 39, { loan: id });
    place(id, { address: PREVIEW_ADDRESS });
  }
  {
    // A loan approved before return times existed, while the listing had no meeting address.
    const id = loan(IT.blanket, "approved", { approved_at: ago(37.8) });
    const req = post("request", IT.blanket, SAM, 38, { loan: id });
    lock(req, "approved", ROSA, 37.8);
    post("approved", IT.blanket, ROSA, 37.8, { loan: id });
    place(id, { address: null, canShare: true });
  }
  {
    const id = loan(IT.lights, "approved", { approved_at: ago(35.8), due_at: ago(2), due_agreed_at: ago(35.6) });
    const { rt } = approve(IT.lights, id, 36, -2);
    lock(rt!, "agreed", SAM, 35.6);
    place(id, { address: PREVIEW_ADDRESS });
  }
  {
    const id = loan(IT.drumPad, "handed_off", { approved_at: ago(33.8), handed_off_at: ago(33), handed_off_by: SAM.id, return_marked: true, due_at: ahead(48), due_agreed_at: ago(33.6) });
    const { rt, appr } = approve(IT.drumPad, id, 34, 48);
    lock(rt!, "agreed", SAM, 33.6);
    lock(appr, "picked_up", SAM, 33);
    lock(post("out", IT.drumPad, SAM, 33, { loan: id }), "brought_back", SAM, 30);
    lock(post("return_check", IT.drumPad, SAM, 30, { loan: id }), "not_back", ROSA, 29.5);
    post("out", IT.drumPad, ROSA, 29.5, { loan: id });
    place(id, { address: PREVIEW_ADDRESS });
    text(ROSA, "I think you tapped that a bit early, the pad isn't back yet.", 29.4);
    text(SAM, "Oops, you're right. I'll drop it off tomorrow.", 29.3);
  }
  {
    // The borrower undid the lender's handoff (their one undo): only the lender can cancel now (F3/F4).
    const id = loan(IT.speaker, "approved", { approved_at: ago(27.8), undone_by: [SAM.id], due_at: ahead(48), due_agreed_at: ago(27.6) });
    const { rt, appr } = approve(IT.speaker, id, 28, 48);
    lock(rt!, "agreed", SAM, 27.6);
    lock(appr, "handed_off", ROSA, 27);
    lock(post("out", IT.speaker, ROSA, 27, { loan: id }), "undone", SAM, 26.5);
    post("approved", IT.speaker, SAM, 26.5, { loan: id });
    place(id, { address: PREVIEW_ADDRESS });
  }
  {
    const id = loan(IT.saw, "approved", { approved_at: ago(24.8), due_proposal_at: ahead(48), due_proposed_by: SAM.id });
    const { rt } = approve(IT.saw, id, 25, 24);
    lock(rt!, "countered", SAM, 24);
    post("return_time", IT.saw, SAM, 24, { loan: id, dueAt: ahead(48) });
    place(id, { address: PREVIEW_ADDRESS });
  }
  {
    const id = loan(IT.stove, "approved", { approved_at: ago(22.8), due_proposal_at: ago(3), due_proposed_by: ROSA.id });
    approve(IT.stove, id, 23, -3);
    place(id, { address: PREVIEW_ADDRESS });
  }

  // ---- Day 3: today and yesterday -----------------------------------------------------------------
  {
    const id = loan(IT.tripod, "handed_off", {
      approved_at: ago(19.8),
      handed_off_at: ago(19),
      handed_off_by: SAM.id,
      borrower_returned_at: ago(6),
      return_marked: true,
      due_at: ahead(72),
      due_agreed_at: ago(19.6),
    });
    const { rt, appr } = approve(IT.tripod, id, 20, 72);
    lock(rt!, "agreed", SAM, 19.6);
    lock(appr, "picked_up", SAM, 19);
    lock(post("out", IT.tripod, SAM, 19, { loan: id }), "brought_back", SAM, 6.1);
    post("return_check", IT.tripod, SAM, 6.1, { loan: id });
  }
  {
    const id = loan(IT.lantern, "approved", { approved_at: ago(17.8), due_at: ahead(48), due_agreed_at: ago(17.5), due_proposal_at: ahead(96), due_proposed_by: ROSA.id });
    const { rt } = approve(IT.lantern, id, 18, 48);
    lock(rt!, "agreed", SAM, 17.5);
    post("return_time", IT.lantern, ROSA, 12, { loan: id, dueAt: ahead(96) });
    place(id, { address: PREVIEW_ADDRESS, listingAddressChanged: true });
  }
  text(ROSA, "I'm away next weekend, so a later return for the lantern would suit me.", 11.9);
  text(ROSA, "Take your time with it.", 11.85);
  text(ROSA, "And the batteries are new.", 11.8);
  {
    const id = loan(IT.badminton, "approved", { approved_at: ago(15.8), due_proposal_at: ahead(120), due_proposed_by: ROSA.id });
    const { rt } = approve(IT.badminton, id, 16, 96);
    lock(rt!, "replaced", ROSA, 15);
    post("return_time", IT.badminton, ROSA, 15, { loan: id, dueAt: ahead(120) });
    place(id, { address: PREVIEW_ADDRESS });
  }
  {
    const id = loan(IT.tent, "approved", { approved_at: ago(9.8), due_at: ahead(72), due_agreed_at: ago(9.5) });
    const { rt } = approve(IT.tent, id, 10, 72);
    lock(rt!, "agreed", SAM, 9.5);
    const update = post("address_update", IT.tent, ROSA, 8, { loan: id });
    update.outcome = "info";
    update.outcome_by = ROSA.id;
    update.outcome_at = update.created_at;
    place(id, { address: PREVIEW_ADDRESS_NEW });
  }
  {
    const id = loan(IT.camera, "requested");
    post("request", IT.camera, SAM, 7, { loan: id });
    place(id, { acceptShares: null });
  }
  {
    const id = loan(IT.snorkel, "requested");
    post("request", IT.snorkel, SAM, 6.5, { loan: id });
    place(id, { acceptShares: PREVIEW_ADDRESS });
  }
  post("queue_offer", IT.hammock, ROSA, 5, { entry: offer(IT.hammock, "offered", 5) });
  post("queue_offer", IT.ringLight, ROSA, 4.5, { entry: offer(IT.ringLight, "offered", 4.5) });
  {
    // A claimed offer posts the request in the same step (path K).
    const id = loan(IT.campTable, "requested");
    const claimed = post("queue_offer", IT.campTable, ROSA, 4, { entry: offer(IT.campTable, "fulfilled", 4) });
    lock(claimed, "claimed", SAM, 3.5);
    post("request", IT.campTable, SAM, 3.5, { loan: id });
    place(id, { acceptShares: PREVIEW_ADDRESS });
  }
  const lastReadSeq = seq;
  {
    const id = loan(IT.guitar, "handed_off", { approved_at: ago(3.2), handed_off_at: ago(2), handed_off_by: SAM.id, due_at: ahead(72), due_agreed_at: ago(3.1) });
    const { rt, appr } = approve(IT.guitar, id, 3.4, 72);
    lock(rt!, "agreed", SAM, 3.1);
    lock(appr, "picked_up", SAM, 2);
    post("out", IT.guitar, SAM, 2, { loan: id });
    place(id, { address: PREVIEW_ADDRESS });
  }
  {
    const id = loan(IT.mixer, "handed_off", { approved_at: ago(1.2), handed_off_at: ago(0.5), handed_off_by: ROSA.id, due_at: ahead(48), due_agreed_at: ago(1) });
    const { rt, appr } = approve(IT.mixer, id, 1.5, 48);
    lock(rt!, "agreed", SAM, 1);
    lock(appr, "handed_off", ROSA, 0.5);
    post("out", IT.mixer, ROSA, 0.5, { loan: id });
    place(id, { address: PREVIEW_ADDRESS });
  }
  const other = viewer.id === ROSA.id ? SAM : ROSA;
  text(other, "Thanks for today. Everything is in the box.", 0.3);
  text(other, "I put the whisk attachment in the side pocket.", 0.28);

  return { items, loans, offers, meeting, windowStart, lastReadSeq, newestSeq: seq };
}

/** The deleted-account variant: the other person's texts are removed and their name and ids are gone. */
function withoutOther(b: Built, otherId: string): Built {
  const gone = (id: string | null) => (id === otherId ? null : id);
  const items = b.items.map((item): TimelineItem => {
    if (item.type === "text") {
      const m = item.message;
      return m.sender_id === otherId ? { type: "text", message: { ...m, sender_id: null, body: "", removed: true } } : item;
    }
    return { type: "card", card: { ...item.card, from_id: gone(item.card.from_id), outcome_by: gone(item.card.outcome_by) } };
  });
  const loans: Record<string, CardLoan> = {};
  for (const [id, l] of Object.entries(b.loans)) {
    loans[id] = { ...l, lender_id: gone(l.lender_id), borrower_id: gone(l.borrower_id), handed_off_by: gone(l.handed_off_by), due_proposed_by: gone(l.due_proposed_by) };
  }
  const offers: Record<string, CardOffer> = {};
  for (const [id, o] of Object.entries(b.offers)) offers[id] = { ...o, owner_id: gone(o.owner_id) };
  return { ...b, items, loans, offers };
}

const isPreviewRole = (v: unknown): v is PreviewRole => v === "lender" || v === "borrower";
const SEND_STATES: SendState[] = ["ok", "you_blocked", "unavailable", "deleted", "adult_only"];
const START_STATES: StartState[] = ["ok", "you_blocked", "unavailable", "cap_reached", "adult_only"];

/** ?as= (default borrower, like the old sample) and ?state= (default ok), validated. */
export function previewParams(search: { as?: unknown; state?: unknown }) {
  const as: PreviewRole = isPreviewRole(search.as) ? search.as : "borrower";
  const state = SEND_STATES.find((s) => s === search.state) ?? "ok";
  return { as, state };
}

function previewBuilt(as: PreviewRole, state: SendState, now: number) {
  const b = buildPreview(now, as);
  const viewer = as === "lender" ? ROSA : SAM;
  const other = as === "lender" ? SAM : ROSA;
  return { b: state === "deleted" ? withoutOther(b, other.id) : b, viewer, other: state === "deleted" ? null : other };
}

/** The other person in the sample chat (null in the deleted-account variant), for the phone bar's title. */
export function previewOther(as: PreviewRole, state: SendState): Person | null {
  if (state === "deleted") return null;
  return as === "lender" ? SAM : ROSA;
}

/** The sample chat for /messages/preview. `loan` (?loan=) focuses a fixture loan when it is one. */
export function previewConversation(opts: { as: PreviewRole; state: SendState; now?: number; loan?: string | null }): ConversationView {
  const now = opts.now ?? Date.now();
  const { b, viewer, other } = previewBuilt(opts.as, opts.state, now);
  const items = b.items.filter((i) => (i.type === "text" ? i.message.seq : i.card.seq) >= b.windowStart);
  const openCards = b.items.flatMap((i) => (i.type === "card" && i.card.outcome === null ? [i.card] : []));
  return {
    id: PREVIEW_CONVERSATION_ID,
    me: viewer,
    other,
    state: opts.state,
    items,
    openCards,
    olderCursor: b.windowStart,
    newestSeq: b.newestSeq,
    lastReadSeq: b.lastReadSeq,
    loans: b.loans,
    offers: b.offers,
    meeting: b.meeting,
    focusLoanId: opts.loan && opts.loan in b.loans ? opts.loan : null,
    renderedAt: now,
  };
}

/** An older page of the sample chat (GET /api/messages/preview?before=<seq>). */
export function previewFeedPage(opts: { as: PreviewRole; state: SendState; now?: number; before: number; limit?: number }): FeedPage {
  const { b } = previewBuilt(opts.as, opts.state, opts.now ?? Date.now());
  const older = b.items.filter((i) => (i.type === "text" ? i.message.seq : i.card.seq) < opts.before);
  const items = older.slice(-(opts.limit ?? 50));
  const first = items[0];
  const firstSeq = first ? (first.type === "text" ? first.message.seq : first.card.seq) : null;
  return {
    items,
    loans: {},
    offers: {},
    meeting: {},
    olderCursor: firstSeq !== null && items.length < older.length ? firstSeq : null,
  };
}

/** /messages/with/<id> in preview: the start page, for each state (?state=). */
export function previewNewConversation(opts: { as: PreviewRole; state: unknown; now?: number }): NewConversationView {
  const state = START_STATES.find((s) => s === opts.state) ?? "ok";
  return {
    me: opts.as === "lender" ? ROSA : SAM,
    other: opts.as === "lender" ? SAM : ROSA,
    state,
    renderedAt: opts.now ?? Date.now(),
  };
}

/** The chat list in preview: the sample chat first (it opens), then rows that show each list state. */
export function previewConversationList(opts: { as: PreviewRole; now?: number }): ConversationPage {
  const now = opts.now ?? Date.now();
  const other = opts.as === "lender" ? SAM : ROSA;
  const ago = (hours: number) => new Date(now - hours * HOUR).toISOString();
  const row = (n: number, r: Partial<ConversationSummary>): ConversationSummary => ({
    id: fakeId(0xa, n),
    other: null,
    lastActivityAt: ago(n),
    lastSeq: 10 + n,
    lastType: "text",
    lastFromMe: false,
    lastPreview: null,
    lastCardKind: null,
    lastCardOutcome: null,
    lastItemTitle: null,
    unread: 0,
    needsYou: false,
    iBlocked: false,
    ...r,
  });
  return {
    rows: [
      row(0, {
        id: PREVIEW_CONVERSATION_ID,
        other,
        lastActivityAt: ago(0.28),
        lastPreview: "I put the whisk attachment in the side pocket.",
        unread: 9,
        needsYou: true,
      }),
      row(2, { other: { id: fakeId(0xb, 1), display_name: "ليلى حداد" }, lastPreview: "Thanks, see you at the library then.", unread: 1 }),
      row(5, { other: { id: fakeId(0xb, 2), display_name: "Noor" }, lastType: "card", lastCardKind: "request", lastItemTitle: "Camping hammock", needsYou: opts.as === "lender", unread: 1 }),
      row(9, { other: { id: fakeId(0xb, 3), display_name: "Jonah" }, lastFromMe: true, lastPreview: "Sounds good, Saturday at 10." }),
      row(20, { other: { id: fakeId(0xb, 4), display_name: "Priya" }, lastType: "card", lastCardKind: "request", lastCardOutcome: "declined", lastItemTitle: "Ukulele" }),
      row(26, { other: { id: fakeId(0xb, 5), display_name: "Theo" }, lastPreview: "Are you around this week?", iBlocked: true }),
      row(30, { other: { id: fakeId(0xb, 6), display_name: "Ana" }, lastType: "card", lastCardKind: "queue_offer", lastItemTitle: "Bike pump", needsYou: opts.as === "borrower", unread: 1 }),
      row(50, { other: null, lastPreview: null }),
      row(70, { other: { id: fakeId(0xb, 7), display_name: "Wen" }, lastType: "card", lastCardKind: "return_time", lastItemTitle: "Camp stove" }),
    ],
    next: null,
  };
}

/** The badges in preview (matches previewConversationList). */
export function previewUnread(list: ConversationPage): UnreadSummary {
  const conversations: UnreadSummary["conversations"] = {};
  for (const r of list.rows) conversations[r.id] = { unread: r.unread, needsYou: r.needsYou };
  return {
    total: list.rows.reduce((sum, r) => sum + r.unread, 0),
    needsYou: list.rows.filter((r) => r.needsYou).length,
    conversations,
  };
}

/** Settings, "Blocked members", in preview. */
export function previewBlockedMembers(now = Date.now()): BlockedMember[] {
  return [
    { id: fakeId(0xb, 5), display_name: "Theo", blocked_at: new Date(now - 26 * HOUR).toISOString() },
    { id: fakeId(0xb, 8), display_name: null, blocked_at: new Date(now - 300 * HOUR).toISOString() },
  ];
}
