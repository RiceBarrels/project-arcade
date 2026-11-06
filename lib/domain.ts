import type { Translator } from "@/i18n/core";
import { msg } from "@/i18n/msg";
import { isLocale } from "@/lib/site";

// Domain types and pure helpers shared by server and client code.
// Row types mirror supabase/01-schema.sql. Labels are English source strings
// (msg): translate them where they're shown, t(CONDITION_LABEL[c]).

export type Condition = "new" | "like_new" | "good" | "fair" | "worn";
export type ItemStatus = "available" | "on_loan" | "hidden";
export type QueueStatus = "waiting" | "offered" | "fulfilled" | "cancelled" | "expired";
export type LoanStatus =
  | "requested"
  | "approved"
  | "handed_off"
  | "returned"
  | "damaged"
  | "declined"
  | "cancelled";

export interface Category {
  slug: string;
  name: string;
}

/** Public profile fields (profiles is world-readable; never includes email). */
export interface Profile {
  id: string;
  display_name: string;
  city: string | null;
  bio: string | null;
  avatar_url: string | null;
  over_18_confirmed: boolean;
  created_at: string;
}

export interface Item {
  id: string;
  owner_id: string;
  title: string;
  category: string;
  safety_ack: boolean;
  description: string | null;
  condition: Condition;
  is_free: boolean;
  fee_amount: number | null;
  fee_period: "day" | "week" | "loan" | null;
  damage_price: number;
  damage_waived: boolean;
  currency: string;
  /** The public area label ("Yorkville, Toronto"), or older free text for a listing without a meeting address (approx null). */
  city: string;
  /** The public area cell (supabase/23), or null while the listing has no meeting address. Never the exact point. */
  approx: { lat: number; lng: number; step: 0.01 | 0.05 } | null;
  photos: string[];
  status: ItemStatus;
  created_at: string;
}

/** An item plus its live queue length (public.item_queue_length). */
export interface ItemWithQueue extends Item {
  queue_length: number;
}

export interface QueueEntry {
  id: string;
  item_id: string;
  user_id: string;
  status: QueueStatus;
  offered_at: string | null;
  created_at: string;
}

export interface Loan {
  id: string;
  item_id: string;
  borrower_id: string;
  lender_id: string;
  status: LoanStatus;
  damage_note: string | null;
  damage_price: number;
  damage_waived: boolean;
  requested_at: string;
  /** The AGREED return time, ISO (supabase/18); null until both people agreed once. Written by the database only. */
  due_at: string | null;
  /** When due_at was agreed; null exactly when due_at is null. */
  due_agreed_at: string | null;
  /** The pending proposal, ISO, or null. The only time the app writes. It never removes the agreed due_at. */
  due_proposal_at: string | null;
  /** Who made the pending proposal (set by the database); null when nothing is pending or that account was deleted. */
  due_proposed_by: string | null;
}

/** public.profile_stats(). borrowed_damaged is not in the schema yet (requested from the database session). */
export interface ProfileStats {
  items_listed: number;
  loans_completed: number;
  loans_damaged: number;
  borrowed_returned: number;
  borrowed_damaged: number | null;
}

export const CONDITION_LABEL: Record<Condition, string> = {
  new: msg("New"),
  like_new: msg("Like new"),
  good: msg("Good"),
  fair: msg("Fair"),
  worn: msg("Well used"),
};

// Allowlist of category slugs. High-risk categories (power tools, vehicles,
// climbing, medical equipment) are deliberately absent in v1; the DB has a
// matching check constraint as a backstop.
export const categories: Category[] = [
  { slug: "hand-tools", name: msg("Hand tools") },
  { slug: "cameras", name: msg("Cameras") },
  { slug: "camping", name: msg("Camping") },
  { slug: "games", name: msg("Games") },
  { slug: "music", name: msg("Instruments") },
  { slug: "sports", name: msg("Sports") },
  { slug: "kitchen", name: msg("Kitchen") },
  { slug: "party", name: msg("Party & events") },
];

export const BLOCKED_CATEGORIES = [msg("Power tools"), msg("Vehicles"), msg("Climbing gear"), msg("Medical equipment")];

export const RESPONSE_WINDOW_HOURS = 48;
export const LAST_CALL_HOURS = 6;

// ---- Messages and loan cards (supabase/26-28) -------------------------------
// Mirrors of the SQL limits, for copy and display only: the database is the
// authority and refuses on its own (docs/messages-plan.md 1.10).

/** Longest text message, after trimming (messages.body check, supabase/05). */
export const MESSAGE_MAX = 2000;
/** Texts per sender per minute, and the loose hourly cap on top (messages_rate_limit, 26). */
export const MESSAGES_PER_MINUTE = 30;
export const MESSAGES_PER_HOUR = 300;
/** New chats a member may start in a rolling 24 hours (message, request or queue join to someone new). */
export const NEW_CONVERSATIONS_PER_DAY = 20;
/** Queue joins per member per item in 7 days (queue_join_guard, 26). */
export const QUEUE_JOINS_PER_ITEM_PER_WEEK = 3;
/** Blocks per member (block_member, 26). */
export const BLOCKS_MAX = 1000;
/** The person who did not confirm a handoff can undo it this long after it (27). */
export const HANDOFF_UNDO_HOURS = 24;
/** A damage report needs the handoff to be this old (13), or HANDOFF_UNDO_HOURS when only the lender confirmed it (28). */
export const DAMAGE_WAIT_HOURS = 1;
/** Return-time proposals per person per loan in 24 hours (loans_cards, 27). */
export const PROPOSALS_PER_PERSON_PER_DAY = 5;
/** Address-update cards per loan in 24 hours (share_meeting_place, 27). */
export const ADDRESS_SHARES_PER_DAY = 3;
/** Timeline items per page (texts and cards together). */
export const MESSAGES_PAGE = 50;
/** A ?loan= window starts this many items before that loan's newest card and runs to the newest item... */
export const LOAN_WINDOW_BEFORE = 10;
/** ...unless that is more than this many items; then the newest page opens instead. */
export const LOAN_WINDOW_MAX = 200;
/** Polling while there is no realtime (29): an open chat, the list, the unread badge. */
export const POLL_CONVERSATION_MS = 20_000;
export const POLL_LIST_MS = 60_000;
export const POLL_UNREAD_MS = 60_000;
/** A read mark is sent at most this often per chat. */
export const READ_MARK_MIN_MS = 5_000;
/** Live updates through supabase/29 (later batch). */
export const REALTIME_ENABLED = false;

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID_RE.test(s);

/** Milliseconds left in a 48h offer window at `now` (negative once expired). */
export function offerMsLeft(offeredAt: string, now: number) {
  return Date.parse(offeredAt) + RESPONSE_WINDOW_HOURS * 3_600_000 - now;
}

export function formatTimeLeft(ms: number, t: Translator) {
  if (ms <= 0) return t("{m}m", { m: 0 });
  const totalMin = Math.floor(ms / 60_000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? t("{h}h {m}m", { h, m }) : t("{m}m", { m });
}

export function feeLabel(item: Pick<Item, "is_free" | "fee_amount" | "fee_period"> & { currency?: string }, t: Translator) {
  if (item.is_free || item.fee_amount == null) return t("Free");
  const amount = t.money(item.fee_amount, item.currency);
  if (item.fee_period === "day") return t("{amount} per day", { amount });
  if (item.fee_period === "week") return t("{amount} per week", { amount });
  return t("{amount} per loan", { amount });
}

export function damageLabel(item: Pick<Item, "damage_price" | "damage_waived"> & { currency?: string }, t: Translator) {
  return item.damage_waived ? t("No charge if damaged") : t.money(item.damage_price, item.currency);
}

/**
 * A stored photo path the app will show: <owner uuid>/<name>[/<name>[/<name>]],
 * each name plain characters with dots only inside (no "..", no leading dot),
 * at most 200 characters. The same rule items_guard enforces (supabase/11).
 */
const PHOTO_PATH_SAFE = /^[0-9a-f-]{36}(\/[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*){1,3}$/;
export const isPhotoPath = (path: unknown): path is string =>
  typeof path === "string" && path.length <= 200 && PHOTO_PATH_SAFE.test(path);

/** Public URL of a file in the item-photos bucket (bucket is public-read), or null for a path that breaks the rule. */
export function photoPublicUrl(path: string) {
  if (!isPhotoPath(path)) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/item-photos/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** Month the member joined, in the page language: "March 2026", "2026年3月". */
export const memberSince = (createdAt: string, t: Translator) => t.date(createdAt, { year: "numeric", month: "long" });

/**
 * Only allow same-site, locale-prefixed relative paths as post-login targets
 * (prevents open redirects via ?next=).
 */
export function safeNextPath(next: string | null | undefined, fallback = "/en") {
  if (!next || next.startsWith("//") || next.includes("\\")) return fallback;
  const first = next.split(/[/?#]/)[1] ?? "";
  if (!next.startsWith("/") || !isLocale(first)) return fallback;
  return next;
}

/**
 * Writes (listings and photos, requests, queue changes, return checks,
 * reports, messages, feedback, profile edits, account deletion), for every
 * signed-in user. Set to false to go back to preview mode: forms still
 * validate, then show a "preview only" notice and nothing is sent.
 */
export const WRITES_ENABLED = true;

// ---- Return time (loans, supabase/16 and 18) --------------------------------
// Instants (timestamptz): the browser builds them from the local date and time
// the person picked and sends them as ISO (UTC); they are shown in each
// viewer's own time zone (DueAt, components/request-form.tsx). The lender
// proposes one when approving (due_proposal_at); the other person accepts it
// (accept_return_time), and the database moves it into due_at, the agreed
// time. Later either person can propose a new time: it waits beside the
// agreed one, which stays in force until the other person accepts the new
// one. The handoff needs an agreed time that is still ahead.

/**
 * The one return time a list shows: the agreed time when there is one,
 * otherwise the pending proposal (as item_return_time does for the public page).
 */
export function listedReturnTime(loan: Pick<Loan, "due_at" | "due_proposal_at">): { at: string | null; agreed: boolean } {
  return loan.due_at ? { at: loan.due_at, agreed: true } : { at: loan.due_proposal_at, agreed: false };
}

/** Whether the other person's proposal is waiting for this viewer (also when the proposer's account was deleted). */
export function proposalWaitingFor(loan: Pick<Loan, "due_proposal_at" | "due_proposed_by">, viewerId: string) {
  return loan.due_proposal_at !== null && loan.due_proposed_by !== viewerId;
}

/** The return can be at most this many days ahead. */
export const DUE_MAX_DAYS = 30;
const DUE_MAX_MS = DUE_MAX_DAYS * 86_400_000;
// Clock drift between the browser that checked the time and the server.
const DUE_SLACK_MS = 5 * 60_000;

/** Milliseconds of an ISO timestamp, or null. */
function dueMs(iso: unknown) {
  if (typeof iso !== "string" || iso.length > 40) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

/** Why a picked return time can't be used ("past" / "far"), or null when it is later than now and at most 30 days ahead. */
export function dueAtProblem(iso: string, now: number): "past" | "far" | null {
  const ms = dueMs(iso);
  if (ms === null || ms <= now) return "past";
  return ms > now + DUE_MAX_MS ? "far" : null;
}

/**
 * Server-side check of a return time (same rule as the database, supabase/16,
 * with a few minutes of slack at the far end for clock drift). The ISO string
 * to store, or null.
 */
export function dueAtAllowed(iso: unknown, now: number) {
  const ms = dueMs(iso);
  if (ms === null || ms <= now || ms > now + DUE_MAX_MS + DUE_SLACK_MS) return null;
  return new Date(ms).toISOString();
}
