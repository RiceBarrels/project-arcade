import type { NextRequest } from "next/server";
import { getConversationList, parseListCursor } from "@/lib/data/conversations";
import { getCurrentUserId } from "@/lib/data/session";
import { previewConversationList, type PreviewRole } from "@/lib/mock-messages";

// The chat list (my_conversations) for the sidebar and the phone list (3.1, 3.11).
// GET only, signed in, never cached. ?before=<lastActivityAt>,<id> for the next
// page; ?preview=lender|borrower for the fixture list of /messages/preview.
//   200 ConversationPage | 401 {error:"signed_out"} | 503 {error:"unavailable"} (Auth unreachable) | 400 {error:"invalid"}

const HEADERS = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();
  // Auth unreachable: 503, so the list keeps polling (a 401 would stop it for good).
  if (userId === undefined) return Response.json({ error: "unavailable" }, { status: 503, headers: HEADERS });
  if (!userId) return Response.json({ error: "signed_out" }, { status: 401, headers: HEADERS });
  const params = request.nextUrl.searchParams;
  const preview = params.get("preview");
  if (preview === "lender" || preview === "borrower") {
    return Response.json(previewConversationList({ as: preview as PreviewRole }), { headers: HEADERS });
  }
  const raw = params.get("before");
  const before = parseListCursor(raw);
  if (raw !== null && !before) return Response.json({ error: "invalid" }, { status: 400, headers: HEADERS });
  return Response.json(await getConversationList(userId, before), { headers: HEADERS });
}
