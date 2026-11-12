"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { BlockResult } from "@/components/messages/types";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/i18n/config";
import { getCurrentUserOrUnknown } from "@/lib/data/session";
import { isUuid, WRITES_ENABLED } from "@/lib/domain";
import { BLOCK_FAILED, BLOCK_LIMIT, BLOCK_SELF, UNBLOCK_FAILED } from "@/lib/messages/errors";
import { createClient } from "@/lib/supabase/server";

// Block and unblock (supabase/26, block_member / unblock_member; plan 1.8).
// Both run as the caller under the pair lock; the database closes what a block
// closes (requests, a lender's approved loan, queue places both ways) and marks
// the chat read for the blocker. Errors are English source strings; the ones
// with {name} are about the other person: t(error, { name }).

const toLocale = (v: unknown): Locale => (isLocale(v) ? v : DEFAULT_LOCALE);
function signIn(l: Locale): never {
  redirect(`${localePath("/login", l)}?next=${encodeURIComponent(localePath("/messages", l))}`);
}

export async function blockMember(userId: unknown, locale?: unknown): Promise<BlockResult> {
  if (!WRITES_ENABLED || typeof userId !== "string" || !isUuid(userId)) return { ok: false, error: BLOCK_FAILED };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: BLOCK_FAILED };
  if (!user) signIn(toLocale(locale));
  if (userId === user.id) return { ok: false, error: BLOCK_SELF };

  const supabase = await createClient();
  const { error } = await supabase.rpc("block_member", { p_user: userId });
  if (error) {
    if (error.message?.includes("block_limit")) return { ok: false, error: BLOCK_LIMIT };
    if (error.message?.includes("block_self")) return { ok: false, error: BLOCK_SELF };
    return { ok: false, error: BLOCK_FAILED };
  }
  // A block can close requests and queue places and cancel a lender's approved loan, which frees items.
  // "items" is on every cached item read (lib/data/catalogue.ts): the catalogue, item pages and /lending.
  updateTag("items");
  return { ok: true };
}

export async function unblockMember(userId: unknown, locale?: unknown): Promise<BlockResult> {
  if (!WRITES_ENABLED || typeof userId !== "string" || !isUuid(userId)) return { ok: false, error: UNBLOCK_FAILED };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: UNBLOCK_FAILED };
  if (!user) signIn(toLocale(locale));

  const supabase = await createClient();
  const { error } = await supabase.rpc("unblock_member", { p_user: userId });
  // Unblocking reopens nothing, so nothing cached changes.
  return error ? { ok: false, error: UNBLOCK_FAILED } : { ok: true };
}
