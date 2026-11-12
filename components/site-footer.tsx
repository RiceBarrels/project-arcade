import { Suspense } from "react";
import { FeedbackEntry } from "@/components/feedback/feedback-entry";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeMenu } from "@/components/theme";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/link";
import { getT } from "@/i18n/server";
import { getCurrentUserOrUnknown } from "@/lib/data/session";
import { SITE_NAME } from "@/lib/site";

// Footer entries: the shadcn ghost button (44px touch height from its size), like the language and theme menus.
const FOOTER_LINK = buttonVariants({ variant: "ghost" });

// In normal document flow (never fixed/sticky) so it can't cover page content.
// On the page background, so the ghost buttons' hover and open (bg-muted) states show.
export async function SiteFooter() {
  const t = await getT();
  return (
    // Phones, while the listing form's steps are on screen (html[data-listing-steps], components/listing/wizard.tsx): no footer.
    <footer className="mt-12 bg-background max-md:[html[data-listing-steps]_&]:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm font-medium">
        <p>
          {t.rich("<b>{site}</b> is a non-profit community project. No ads, no platform fees, no payments through the site.", {
            b: (c) => <strong>{c}</strong>,
            site: <bdi>{SITE_NAME}</bdi>,
          })}
        </p>
        <nav className="flex flex-wrap gap-2">
          <Link href="/terms" className={FOOTER_LINK}>
            {t("Terms of use")}
          </Link>
          {/* Signed-out visitors only; the footer is in the static shell, so the session check streams in. */}
          <Suspense fallback={null}>
            <SignUpLink label={t("Sign up")} />
          </Suspense>
          <Link href="/changelog" className={FOOTER_LINK}>
            {t("What's new")}
          </Link>
          <FeedbackEntry variant="footer" />
          <LocaleSwitcher />
          {/* Like the language menu beside it; the full choice is the Appearance page. */}
          <ThemeMenu />
        </nav>
      </div>
    </footer>
  );
}

/** "Sign up" only for visitors who aren't signed in. A failed session read shows nothing (not "Sign up" to a member). */
async function SignUpLink({ label }: { label: string }) {
  // Only when known to be signed out (not while Auth can't be reached).
  const user = await getCurrentUserOrUnknown();
  if (user !== null) return null;
  return (
    <Link href="/signup" className={FOOTER_LINK}>
      {label}
    </Link>
  );
}
