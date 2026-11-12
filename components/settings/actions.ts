"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/i18n/config";
import { WRITES_ENABLED } from "@/lib/domain";
import { loanBlock } from "@/lib/data/account";
import { getCurrentUserOrUnknown } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import {
  isDeleteWord,
  DELETE_ERROR,
  OPEN_LOANS,
  type OpenLoansKind,
  DELETE_PREPARED_ERROR,
  DELETE_PREPARED_NO_LISTINGS_ERROR,
  DELETE_PREPARED_PHOTOS_ERROR,
  DELETE_RETRY_ERROR,
  DELETE_RETRY_PHOTOS_ERROR,
  PROFILE_ERROR,
  validateProfile,
  type ProfileErrors,
} from "@/components/settings/shared";

// Real write paths for /settings. Server Actions are public endpoints, so each
// one re-reads the session itself and never trusts an id sent by the client.
// Both refuse when WRITES_ENABLED is false (the client shows the preview
// notice instead of calling them). Errors are English source strings (msg in
// shared.ts) that the client translates. Server Actions can't read the page
// locale, so the client passes it in for the redirects.

export type ProfileResult = { ok: true } | { ok: false; error: string; fields?: ProfileErrors };
/** photosRemoved: the delete stopped after some photos were already gone (shown beside the open-loans warning). */
/**
 * aftermath: what already happened before the delete stopped (listings taken
 * down, photos removed), in words; the page keeps it on screen after the dialog closes.
 */
export type DeleteResult = { ok: false; error: string; loanBlock?: OpenLoansKind; photosRemoved?: boolean; aftermath?: string };

const toLocale = (v: unknown): Locale => (isLocale(v) ? v : DEFAULT_LOCALE);
const loginRedirect = (l: Locale) => `${localePath("/login", l)}?next=${encodeURIComponent(localePath("/settings", l))}`;

export async function updateProfile(input: unknown, locale?: unknown): Promise<ProfileResult> {
  if (!WRITES_ENABLED) return { ok: false, error: PROFILE_ERROR };

  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: PROFILE_ERROR };
  if (!user) redirect(loginRedirect(toLocale(locale)));

  const { values, errors } = validateProfile(input);
  if (Object.keys(errors).length > 0) return { ok: false, error: PROFILE_ERROR, fields: errors };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: values.display_name,
      city: values.city || null,
      bio: values.bio || null,
    })
    .eq("id", user.id);
  if (error) return { ok: false, error: PROFILE_ERROR };

  updateTag(`profile:${user.id}`);
  updateTag("profiles");
  return { ok: true };
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

const BUCKET = "item-photos";
const PAGE = 100;
const MAX_ROUNDS = 10;

/** Every file path under `prefix` (recursing into folders), or null on a storage error. */
async function listFilesUnder(supabase: Supabase, prefix: string): Promise<string[] | null> {
  const storage = supabase.storage.from(BUCKET);
  const files: string[] = [];
  const folders = [prefix];
  while (folders.length > 0) {
    const dir = folders.pop()!;
    for (let offset = 0; ; offset += PAGE) {
      const { data, error } = await storage.list(dir, { limit: PAGE, offset });
      if (error || !data) return null;
      for (const entry of data) {
        const full = `${dir}/${entry.name}`;
        // Folders come back with a null id.
        if (entry.id === null) folders.push(full);
        else files.push(full);
      }
      if (data.length < PAGE) break;
    }
  }
  return files;
}

/**
 * Removes everything under item-photos/<uid>/ (layout <uid>/<item_id>/<file>).
 * delete_my_account() refuses while any object remains, and SQL can't delete
 * storage objects, so this has to go through the Storage API first.
 * `removed` counts the files already gone when it stops, so a failure can say
 * whether any were.
 */
async function removeAllPhotos(supabase: Supabase, uid: string): Promise<{ done: boolean; removed: number; paths: string[] }> {
  const paths: string[] = [];
  const result = (done: boolean) => ({ done, removed: paths.length, paths });
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const files = await listFilesUnder(supabase, uid);
    if (files === null) return result(false);
    if (files.length === 0) return result(true);
    for (let i = 0; i < files.length; i += PAGE) {
      const batch = files.slice(i, i + PAGE);
      const { data, error } = await supabase.storage.from(BUCKET).remove(batch);
      if (error) return result(false);
      // The removed objects (their names are the bucket paths); fall back to what was asked for.
      const gone = (data ?? []).map((o) => o.name).filter((n): n is string => typeof n === "string");
      paths.push(...(gone.length ? gone : batch));
    }
  }
  return result(false);
}

/**
 * After a failed delete that already removed photos: take those paths off the
 * caller's hidden listings, so a later relist can't go live with missing
 * images (it needs a photo again: NO_PHOTOS_RELIST). Own rows only. Best
 * effort: a row that keeps a stale path shows a missing image, nothing worse.
 */
async function dropDeletedPhotos(supabase: Supabase, uid: string, deleted: string[]) {
  if (deleted.length === 0) return;
  const gone = new Set(deleted);
  const { data, error } = await supabase.from("items").select("id, photos").eq("owner_id", uid).eq("status", "hidden");
  if (error || !data) return;
  for (const item of data as { id: string; photos: string[] | null }[]) {
    const photos = item.photos ?? [];
    const keep = photos.filter((p) => !gone.has(p));
    if (keep.length === photos.length) continue;
    await supabase.from("items").update({ photos: keep }).eq("id", item.id).eq("owner_id", uid).eq("status", "hidden");
  }
}

/** The function isn't in the database yet: use the older order (see deleteMyAccount). */
const missingFunction = (error: { code?: string } | null) => error?.code === "PGRST202" || error?.code === "42883";

/** Deletes the signed-in user's account. On success it signs out and redirects, so it only ever returns an error. */
export async function deleteMyAccount(confirm: unknown, locale?: unknown): Promise<DeleteResult> {
  if (!WRITES_ENABLED) return { ok: false, error: DELETE_ERROR };
  if (!isDeleteWord(confirm)) return { ok: false, error: DELETE_ERROR };

  const l = toLocale(locale);
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: DELETE_ERROR };
  if (!user) redirect(loginRedirect(l));

  // Check before touching storage: photo removal can't be undone, and the RPC
  // would refuse afterwards anyway, leaving a live account with no photos.
  // The pre-check mirrors the rule in delete_my_account() (supabase/13).
  // It fails closed: if the check can't run, stop here with the generic error.
  // The RPC itself can't be asked first without side effects, and it refuses
  // while photos remain (05), so photos must go before it; the strict
  // pre-check is what keeps that step from running for a blocked account.
  // (Listing the photos needs the select policy from supabase/12: without it
  // nothing is listed, so nothing is removed, and the RPC refuses with
  // delete_photos_first while any photo is left. Fails safe, not silent.)
  const block = await loanBlock(user.id);
  if (block === "unknown") return { ok: false, error: DELETE_ERROR };
  if (block) return { ok: false, error: OPEN_LOANS[block], loanBlock: block };

  const supabase = await createClient();
  // Order (supabase pre-G file): prepare_account_deletion first. In one
  // transaction, for the caller only, it does delete_my_account's
  // loan_in_progress check, closes requested and approved loans, and takes
  // every listing of the caller's down (on_loan ones too). If it refuses,
  // nothing has changed. Then the photos, then delete_my_account. A failure
  // after prepare leaves an account with hidden listings: safe to try again.
  // Whether the user has listings that are up, for an accurate notice if a later step fails.
  const up = await supabase.from("items").select("id", { count: "exact", head: true }).eq("owner_id", user.id).neq("status", "hidden");
  if (up.error) return { ok: false, error: DELETE_ERROR };
  const prepared = await supabase.rpc("prepare_account_deletion");
  const legacy = missingFunction(prepared.error);
  // Whether listings were taken down: prepare takes down all that were up; the older path counts.
  let tookDown = !legacy && (up.count ?? 0) > 0;
  if (prepared.error && !legacy) {
    if ((prepared.error.message ?? "").includes("loan_in_progress")) return { ok: false, error: OPEN_LOANS.any, loanBlock: "any" };
    return { ok: false, error: DELETE_ERROR };
  }
  if (legacy) {
    // Until that function exists: take the available listings down here, before
    // any photo goes. Own rows only (owner filter, and RLS allows owner updates
    // only, supabase/02). An on_loan item can't be hidden while its loan is open
    // (items_guard, supabase/11). One statement, so on error nothing changed.
    const { data: hid, error: hideError } = await supabase
      .from("items")
      .update({ status: "hidden" })
      .eq("owner_id", user.id)
      .eq("status", "available")
      .select("id");
    if (hideError) return { ok: false, error: DELETE_ERROR };
    tookDown = (hid?.length ?? 0) > 0;
  }
  updateTag("items");
  updateTag(`owner:${user.id}`);
  updateTag(`profile:${user.id}`);

  const photos = await removeAllPhotos(supabase, user.id);
  // From here on a failure says what already happened (listings down, photos
  // gone), and the page keeps that message after the dialog closes. Photo paths
  // that are gone come off the hidden listings first.
  // After prepare: open requests and loans were closed too. The older path closed none, so its notices don't say so.
  const aftermath = !legacy
    ? photos.removed > 0
      ? DELETE_PREPARED_PHOTOS_ERROR
      : tookDown
        ? DELETE_PREPARED_ERROR
        : DELETE_PREPARED_NO_LISTINGS_ERROR
    : photos.removed > 0
      ? DELETE_RETRY_PHOTOS_ERROR
      : tookDown
        ? DELETE_RETRY_ERROR
        : undefined;
  const failed = aftermath ?? DELETE_ERROR;
  if (!photos.done) {
    await dropDeletedPhotos(supabase, user.id, photos.paths);
    return { ok: false, error: failed, aftermath };
  }

  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    await dropDeletedPhotos(supabase, user.id, photos.paths);
    const msg = error.message ?? "";
    if (msg.includes("loan_in_progress")) {
      return { ok: false, error: OPEN_LOANS.any, loanBlock: "any", photosRemoved: photos.removed > 0, aftermath };
    }
    // 'delete_photos_first' (a photo appeared between the cleanup and the call) and anything else.
    return { ok: false, error: failed, aftermath };
  }

  // The auth user and its sessions are gone; clear this browser's session cookies.
  await supabase.auth.signOut({ scope: "local" });
  updateTag(`profile:${user.id}`);
  updateTag("profiles");
  updateTag(`owner:${user.id}`);
  updateTag("items");
  redirect(`${localePath("/", l)}?account=deleted`);
}
