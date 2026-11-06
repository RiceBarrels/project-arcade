import type {
  BlockRisk,
  CardActionName,
  CardButton,
  CardButtonName,
  CardLoan,
  CardOffer,
  CardRole,
  CardToolName,
  CardView,
  DisabledButton,
  HandoffTime,
  LoanCard,
  MeetingInfo,
  ReturnLine,
} from "@/components/messages/types";
import { DAMAGE_WAIT_HOURS, HANDOFF_UNDO_HOURS, RESPONSE_WINDOW_HOURS } from "@/lib/domain";

// The card rules, in one pure module used by the UI (which buttons to show)
// and by cardAction (whether to run one), so the two never drift. The database
// re-checks every move; this only decides what to offer. Codes only: the UI
// maps them to copy. Mirrors docs/messages-plan.md 1.2-1.5 and 3.8, plus the
// owner answers F2(2), F3, F4 and F13.

export interface CardContext {
  /** The card's loan (every kind except queue_offer). */
  loan?: CardLoan | null;
  /** The card's queue entry (queue_offer). */
  offer?: CardOffer | null;
  /** The loan's meeting facts (approved and out cards). Without it no address tools are offered. */
  meeting?: MeetingInfo | null;
  viewerId: string;
  /** Milliseconds: ConversationView.renderedAt during SSR and hydration, then the browser clock. */
  now: number;
}

const HOUR = 3_600_000;

function ms(iso: string | null | undefined) {
  if (!iso) return NaN;
  return Date.parse(iso);
}
const ahead = (iso: string | null | undefined, now: number) => ms(iso) > now;
/** Same instant, compared in milliseconds (the database and the browser format times differently). */
export const sameTime = (a: string | null | undefined, b: string | null | undefined) => {
  const x = ms(a);
  return Number.isFinite(x) && x === ms(b);
};
const iso = (t: number) => new Date(t).toISOString();

/** The card's loan or offer is still at the card's own stage (a stale copy shows no buttons). */
function atStage(card: LoanCard, loan: CardLoan | null | undefined, offer: CardOffer | null | undefined) {
  switch (card.kind) {
    case "request":
      return loan?.status === "requested";
    case "approved":
      return loan?.status === "approved";
    case "out":
      return loan?.status === "handed_off" && loan.borrower_returned_at === null;
    case "return_check":
      return loan?.status === "handed_off" && loan.borrower_returned_at !== null;
    case "return_time":
      return (loan?.status === "approved" || loan?.status === "handed_off") && sameTime(loan.due_proposal_at, card.due_at);
    case "queue_offer":
      return offer?.status === "offered";
    default:
      return false;
  }
}

function roleOf(card: LoanCard, ctx: CardContext): CardRole {
  const { loan, offer, viewerId } = ctx;
  if (card.kind === "queue_offer") {
    if (offer?.user_id === viewerId) return "waiter";
    if (offer?.owner_id === viewerId || card.from_id === viewerId) return "owner";
    return offer ? "none" : card.from_id === viewerId ? "owner" : "waiter";
  }
  if (loan) {
    if (loan.lender_id === viewerId) return "lender";
    if (loan.borrower_id === viewerId) return "borrower";
    return "none";
  }
  // No loan in hand (should not happen): the kinds whose poster is fixed still tell.
  if (card.kind === "request" || card.kind === "return_check") return card.from_id === viewerId ? "borrower" : "lender";
  if (card.kind === "address_update") return card.from_id === viewerId ? "lender" : "borrower";
  return "none";
}

function otherGoneFor(role: CardRole, loan: CardLoan | null | undefined, offer: CardOffer | null | undefined) {
  if (role === "lender") return !loan?.borrower_id;
  if (role === "borrower") return !loan?.lender_id;
  if (role === "waiter") return !offer?.owner_id;
  if (role === "owner") return !offer?.user_id;
  return false;
}

/** The approved card's return-time state: no_valid_time when neither an agreed nor a proposed time is ahead. */
const noValidTime = (loan: CardLoan, now: number) => !ahead(loan.due_at, now) && !ahead(loan.due_proposal_at, now);

/**
 * The time a handoff would send, or why it can't happen (plan 3.8, confirm_handoff in 27, 18's gate).
 * Borrower ("I've got it"): an agreed time still ahead (a newer proposal by the lender stays pending);
 * otherwise the lender's proposal still ahead (accepted in the same call). Lender ("Mark as handed
 * off"): an agreed time still ahead only. null when the loan isn't approved or the viewer isn't a party.
 */
export function handoffTime(loan: CardLoan, viewerId: string, now: number): HandoffTime | null {
  if (loan.status !== "approved") return null;
  const borrower = loan.borrower_id === viewerId;
  if (!borrower && loan.lender_id !== viewerId) return null;
  const proposalAhead = ahead(loan.due_proposal_at, now);
  const proposalMine = loan.due_proposed_by === viewerId;
  if (ahead(loan.due_at, now)) {
    return { ok: true, send: loan.due_at!, accepts: false, pending: proposalAhead && !proposalMine ? loan.due_proposal_at : null };
  }
  if (borrower && proposalAhead && !proposalMine) return { ok: true, send: loan.due_proposal_at!, accepts: true, pending: null };
  if (proposalAhead) return { ok: false, reason: proposalMine ? "waiting_for_their_accept" : "accept_their_time_first" };
  return { ok: false, reason: "no_valid_time" };
}

/**
 * Until when this viewer may undo the loan's handoff (ISO), or null (O1 A, F3, F13): only the person
 * who did not confirm it, within HANDOFF_UNDO_HOURS, before any return mark (even one cleared by
 * "Not back yet"), and once per person per loan.
 */
export function undoUntil(loan: CardLoan, viewerId: string | null, now: number): string | null {
  if (!viewerId || loan.status !== "handed_off" || !loan.handed_off_at) return null;
  if (viewerId !== loan.lender_id && viewerId !== loan.borrower_id) return null;
  if (loan.handed_off_by === viewerId) return null;
  if (loan.borrower_returned_at !== null || loan.return_marked) return null;
  if (loan.undone_by.includes(viewerId)) return null;
  const until = ms(loan.handed_off_at) + HANDOFF_UNDO_HOURS * HOUR;
  return now < until ? iso(until) : null;
}

/**
 * The damage report's wait (13: one hour after the handoff; 28: HANDOFF_UNDO_HOURS when the borrower
 * did not confirm the handoff, unless they have marked it returned, F13). null when it can be sent now.
 */
export function damageWait(loan: CardLoan, now: number): DisabledButton | null {
  if (!loan.handed_off_at) return null;
  const unconfirmed = loan.handed_off_by !== loan.borrower_id && !loan.return_marked;
  const hours = unconfirmed ? Math.max(DAMAGE_WAIT_HOURS, HANDOFF_UNDO_HOURS) : DAMAGE_WAIT_HOURS;
  const until = ms(loan.handed_off_at) + hours * HOUR;
  if (!(now < until)) return null;
  return { name: "check_damaged", reason: unconfirmed ? "damage_unconfirmed" : "damage_too_soon", until: iso(until) };
}

/** When a queue offer's 48 hours end (ms), or NaN without an offer time. */
const offerEnd = (offer: CardOffer | null | undefined) => ms(offer?.offered_at) + RESPONSE_WINDOW_HOURS * HOUR;

/**
 * "Your move": the same predicate as needs_you in my_unread() (supabase/27), condition for condition,
 * so 4号 can compare the two (R6). Only open cards count; the open card already says the loan is at
 * that stage, so like the SQL this does not re-check the loan's status.
 * - request: the lender.
 * - approved: the borrower when "I've got it" works (an agreed time ahead, or the lender's proposal
 *   ahead); the lender when no time is ahead at all, agreed or proposed (D2, F14).
 * - return_time: anyone but its poster, while its time is ahead.
 * - return_check: the lender.
 * - queue_offer: the waiter within 48 hours of the offer; the card's poster (the owner) after them.
 */
export function needsYou(card: LoanCard, ctx: CardContext): boolean {
  if (card.outcome !== null) return false;
  const { loan, offer, viewerId, now } = ctx;
  switch (card.kind) {
    case "request":
      return !!loan && loan.lender_id === viewerId;
    case "approved":
      if (!loan) return false;
      if (loan.borrower_id === viewerId) {
        return ahead(loan.due_at, now) || (ahead(loan.due_proposal_at, now) && loan.due_proposed_by !== null && loan.due_proposed_by === loan.lender_id);
      }
      return loan.lender_id === viewerId && noValidTime(loan, now);
    case "return_time":
      return card.from_id !== viewerId && ahead(card.due_at, now);
    case "return_check":
      return !!loan && loan.lender_id === viewerId;
    case "queue_offer": {
      if (!offer?.offered_at) return false;
      const end = offerEnd(offer);
      if (offer.user_id === viewerId) return now < end;
      return card.from_id === viewerId && now >= end;
    }
    default:
      return false;
  }
}

const button = (name: CardButtonName, confirm: CardButton["confirm"], primary = false): CardButton => ({ name, primary, confirm });

/** The return-time line of an approved or out card. */
function returnLine(card: LoanCard, loan: CardLoan, now: number): ReturnLine | null {
  if (loan.due_at) return { at: loan.due_at, state: ahead(loan.due_at, now) ? "agreed" : "passed" };
  if (card.kind === "approved" && loan.due_proposal_at) return { at: loan.due_proposal_at, state: "proposed" };
  return null;
}

/** What one viewer sees on one card, as codes (plan 3.8). */
export function cardView(card: LoanCard, ctx: CardContext): CardView {
  const { loan, offer, meeting, viewerId, now } = ctx;
  const role = roleOf(card, ctx);
  const otherGone = otherGoneFor(role, loan, offer);
  const live = card.outcome === null && atStage(card, loan, offer) && role !== "none";
  const view: CardView = {
    role,
    fromMe: card.from_id !== null && card.from_id === viewerId,
    live,
    actions: [],
    disabled: [],
    tools: [],
    waitingFor: null,
    derived: null,
    needsYou: needsYou(card, ctx),
    returnTime: null,
    showAddress: false,
    handoff: null,
    undoUntil: null,
    offerEndsAt: null,
    outcomeBy: card.outcome === null || card.outcome_by === null ? null : card.outcome_by === viewerId ? "me" : "other",
    otherGone,
  };
  if (card.kind === "queue_offer" && offer?.offered_at) view.offerEndsAt = iso(offerEnd(offer));
  if (loan && (card.kind === "approved" || card.kind === "out")) view.returnTime = returnLine(card, loan, now);
  if (card.kind === "return_time" && card.outcome === null && !ahead(card.due_at, now)) view.derived = "time_passed";
  if (!live) return view;

  const tools: CardToolName[] = [];
  // Address tools (approved and out) and the Propose tool (approved, out, return_check), while no
  // return_time card is open (the open one has its own Suggest / Change buttons).
  const addressTools = () => {
    view.showAddress = true;
    if (meeting?.address) tools.push("copy_address");
    if (role === "lender" && meeting && (meeting.canShare || meeting.listingAddressChanged)) tools.push("share_address");
  };
  const proposeTool = () => {
    if (!otherGone && loan && loan.due_proposal_at === null) tools.push("propose_time");
  };

  switch (card.kind) {
    case "request": {
      const l = loan!;
      if (role === "lender") {
        view.actions.push(button("approve", "approve_sheet", true), button("decline", "confirm"));
        const takenDown = l.item_status === null || l.item_status === "hidden";
        if (takenDown || l.item_status === "on_loan") {
          view.derived = takenDown ? "item_taken_down" : "item_out_elsewhere";
          view.disabled.push({ name: "approve", reason: view.derived, until: null });
        }
      } else {
        view.actions.push(button("withdraw", "confirm"));
        view.waitingFor = "answer";
      }
      break;
    }
    case "return_time": {
      if (otherGone) break;
      if (view.fromMe) {
        view.actions.push(button("change", "time_picker"));
        view.waitingFor = "time";
      } else {
        // A passed time can't be accepted, only answered with another (plan 1.2).
        if (view.derived !== "time_passed") view.actions.push(button("accept_time", "none", true));
        view.actions.push(button("counter", "time_picker"));
      }
      break;
    }
    case "approved": {
      const l = loan!;
      view.handoff = handoffTime(l, viewerId, now);
      if (noValidTime(l, now)) view.derived = "no_valid_time";
      if (role === "borrower") {
        view.actions.push(button("got_it", "confirm", true));
        // F3/F4: once the borrower used their one undo, only the lender can cancel.
        if (!l.undone_by.includes(viewerId)) view.actions.push(button("cancel", "confirm"));
      } else {
        view.actions.push(button("hand_over", "confirm"), button("cancel", "confirm"));
        view.waitingFor = "pickup";
      }
      if (view.handoff && !view.handoff.ok) {
        view.disabled.push({ name: role === "borrower" ? "got_it" : "hand_over", reason: view.handoff.reason, until: null });
      }
      addressTools();
      proposeTool();
      break;
    }
    case "out": {
      const l = loan!;
      if (role === "borrower") view.actions.push(button("returned", "confirm", true));
      else {
        view.actions.push(button("check_return", "return_check", true));
        const wait = damageWait(l, now);
        if (wait) view.disabled.push(wait);
      }
      view.undoUntil = otherGone ? null : undoUntil(l, viewerId, now);
      if (view.undoUntil) view.actions.push(button("undo_handoff", "confirm"));
      addressTools();
      proposeTool();
      break;
    }
    case "return_check": {
      const l = loan!;
      if (role === "lender") {
        view.actions.push(button("check_ok", "confirm", true), button("check_damaged", "damage_note"), button("not_back", "none"));
        const wait = damageWait(l, now);
        if (wait) view.disabled.push(wait);
      } else {
        view.waitingFor = "check";
      }
      proposeTool();
      break;
    }
    case "queue_offer": {
      const timedOut = !(now < offerEnd(offer));
      if (role === "waiter") {
        if (timedOut) view.derived = "offer_timed_out";
        else if (!offer!.item || offer!.item.status === "hidden") view.derived = "item_taken_down";
        // D39: no Claim on a taken-down item; after 48 hours Pass still closes it ("Ran out of time").
        else view.actions.push(button("claim", "claim_sheet", true));
        view.actions.push(button("pass", "confirm"));
      } else {
        view.actions.push(button("skip", "confirm"));
        view.waitingFor = "claim";
      }
      break;
    }
    default:
      break;
  }
  view.tools = tools;
  return view;
}

/**
 * Whether cardAction may run `action` on this card for this viewer: the same rules as the buttons and
 * tools, plus "not disabled". On an out card the lender's check_ok / check_damaged come through the
 * check_return dialog. Claim is not a cardAction (requestItem).
 */
export function cardActionAllowed(card: LoanCard, action: CardActionName, ctx: CardContext): boolean {
  const view = cardView(card, ctx);
  if (!view.live) return false;
  const disabled = (name: CardButtonName) => view.disabled.some((d) => d.name === name);
  if (action === "propose_time" || action === "share_address") return view.tools.includes(action);
  if ((action === "check_ok" || action === "check_damaged") && card.kind === "out") {
    return view.actions.some((a) => a.name === "check_return") && !disabled(action);
  }
  return view.actions.some((a) => a.name === action) && !disabled(action);
}

/**
 * Loans a lender's block could end right now (F2(2) refinement): the borrower can still undo the
 * handoff, which then cancels the loan. For the warning in the block confirm.
 */
export function blockRisks(loans: Iterable<CardLoan>, viewerId: string, now: number): BlockRisk[] {
  const risks: BlockRisk[] = [];
  for (const loan of loans) {
    if (loan.lender_id !== viewerId) continue;
    const until = undoUntil(loan, loan.borrower_id, now);
    if (until) risks.push({ loan_id: loan.id, item_title: loan.item_title, until });
  }
  return risks;
}
