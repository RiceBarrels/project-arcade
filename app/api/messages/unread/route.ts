import type { NextRequest } from "next/server";
import { getUnread } from "@/lib/data/conversations";
import { getCurrentUserId } from "@/lib/data/session";
import { previewConversationList, previewUnread } from "@/lib/mock-messages";

// Unread counts and "Your move" per chat (my_unread, S8) for the tab and header
// badges, so the root layout's static shell gets no new dynamic hole (3.1).
// GET only, signed in, never cached. ?preview=lender|borrower: the fixture numbers.
//   200 UnreadSummary | 401 {error:"signed_out"} | 503 {error:"unavailable"} (Auth unreachable: try again later)

const HEADERS = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();
  if (userId === undefined) return Response.json({ error: "unavailable" }, { status: 503, headers: HEADERS });
  if (!userId) return Response.json({ error: "signed_out" }, { status: 401, headers: HEADERS });
  const preview = request.nextUrl.searchParams.get("preview");
  if (preview === "lender" || preview === "borrower") {
    return Response.json(previewUnread(previewConversationList({ as: preview })), { headers: HEADERS });
  }
  return Response.json(await getUnread(), { headers: HEADERS });
}
