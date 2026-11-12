import type { NextRequest } from "next/server";
import { getFeedDelta, getFeedPage } from "@/lib/data/conversations";
import { getCurrentUserId } from "@/lib/data/session";
import { isUuid } from "@/lib/domain";
import { PREVIEW_CONVERSATION_ID, previewFeedPage, previewParams } from "@/lib/mock-messages";

// One chat's feed (3.1): GET only, signed in, never cached. GET so that
// write-blocked browser runs can page and poll.
//   ?before=<seq>  an older page: FeedPage
//   ?after=<seq>   everything since: FeedDelta, or {changed:false} when nothing has a newer seq
// 401 {error:"signed_out"}; 503 {error:"unavailable"} while Auth is unreachable; 404 {error:"not_found"} for an id that isn't one of your chats
// (no rows either way); 400 {error:"invalid"}.
// "preview" is the fixture chat of /messages/preview (?as=lender|borrower, ?state=...):
// pages come from lib/mock-messages.ts and a poll never finds anything new.

const HEADERS = { "Cache-Control": "private, no-store" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: HEADERS });

/** A whole seq number from the query, or null. */
function seqParam(raw: string | null) {
  if (raw === null || !/^\d{1,15}$/.test(raw)) return null;
  return Number(raw);
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ conversationId: string }> }) {
  const [{ conversationId }, userId] = await Promise.all([params, getCurrentUserId()]);
  // Auth unreachable: 503, so the chat keeps polling (a 401 would stop it for good).
  if (userId === undefined) return reply({ error: "unavailable" }, 503);
  if (!userId) return reply({ error: "signed_out" }, 401);
  const search = request.nextUrl.searchParams;
  const before = seqParam(search.get("before"));
  const after = seqParam(search.get("after"));
  if ((before === null) === (after === null)) return reply({ error: "invalid" }, 400);

  if (conversationId === PREVIEW_CONVERSATION_ID) {
    if (after !== null) return reply({ changed: false });
    const { as, state } = previewParams({ as: search.get("as"), state: search.get("state") });
    return reply(previewFeedPage({ as, state, before: before! }));
  }
  if (!isUuid(conversationId)) return reply({ error: "not_found" }, 404);
  const body = before !== null ? await getFeedPage(conversationId, userId, before) : await getFeedDelta(conversationId, userId, after!);
  return body ? reply(body) : reply({ error: "not_found" }, 404);
}
