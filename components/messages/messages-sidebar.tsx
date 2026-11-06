"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { stripLocale } from "@/i18n/config";
import type { PreviewRole } from "@/lib/mock-messages";
import { ConversationSidebar } from "./conversation-list";
import type { ConversationPage } from "./types";

/**
 * The Messages layout's sidebar (plan 4.2). A layout can't see the URL, so
 * the choice is made here: on /messages/preview the sample list for the same
 * role (?as=, borrower by default, as previewParams), anywhere else yours,
 * seeded from the server's first page (`initial`, kept for when you leave the
 * sample chat).
 */
export function MessagesSidebar({ initial }: { initial: ConversationPage | null }) {
  const path = stripLocale(usePathname());
  const as = useSearchParams().get("as");
  const preview: PreviewRole | null = path === "/messages/preview" ? (as === "lender" ? "lender" : "borrower") : null;
  return <ConversationSidebar initial={initial} preview={preview} />;
}
