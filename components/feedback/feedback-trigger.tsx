"use client";

import { usePathname } from "next/navigation";
import { ChevronRight, MessageSquareText } from "lucide-react";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { FeedbackDialog } from "./feedback-dialog";
import { buttonVariants } from "@/components/ui/button";
import { FLAT_ROW } from "@/components/flat-list";

export type FeedbackVariant = "footer" | "me";

const STYLE: Record<FeedbackVariant, string> = {
  footer: buttonVariants({ variant: "ghost" }),
  me: FLAT_ROW,
};

function Content({ variant }: { variant: FeedbackVariant }) {
  const t = useT();
  if (variant !== "me") return <>{t("Send feedback")}</>;
  return (
    <>
      <MessageSquareText aria-hidden className="size-5 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{t("Send feedback")}</span>
        <span className="block text-sm text-muted-foreground">{t("Found a bug or have an idea?")}</span>
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
    </>
  );
}

/** Placeholder while the session streams in (no pathname: it may not be known during prerendering). */
export function FeedbackPlaceholder({ variant }: { variant: FeedbackVariant }) {
  return (
    <Link href="/login" className={STYLE[variant]}>
      <Content variant={variant} />
    </Link>
  );
}

/** Opens the feedback dialog for members; signed-out visitors go to sign in and come back here. */
export function FeedbackTrigger({ variant, signedIn }: { variant: FeedbackVariant; signedIn: boolean }) {
  const pathname = usePathname();
  if (!signedIn) {
    return (
      <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={STYLE[variant]}>
        <Content variant={variant} />
      </Link>
    );
  }
  return (
    <FeedbackDialog>
      <button type="button" className={STYLE[variant]}>
        <Content variant={variant} />
      </button>
    </FeedbackDialog>
  );
}
