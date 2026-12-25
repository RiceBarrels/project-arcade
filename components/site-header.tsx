import { Suspense } from "react";
import { ListOrdered, MessagesSquare, Handshake } from "lucide-react";
import { CategoryNav } from "@/components/header/category-nav";
import { Button } from "@/components/ui/button";
import { HeaderFold } from "@/components/header/header-fold";
import { HeaderLink } from "@/components/header/header-link";
import { HeaderSearch } from "@/components/header/header-search";
import { LanautLogo } from "@/components/brand/lanaut-logo";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserSlot, UserSlotFallback } from "@/components/user-slot";
import { Link } from "@/i18n/link";
import { getT } from "@/i18n/server";
import { SITE_STAGE } from "@/lib/site";

// Desktop and tablet header (md and up); phones get TopBar + BottomNav.
// The language and theme menus live in the footer (and the Language and Appearance pages).
// Row 1: name, search (on its own line below xl), then the actions, which
// may wrap at the narrowest widths in the longer languages. Row 2:
// the categories (components/header/category-nav.tsx). Static chrome
// prerenders; the signed-in slot and the parts that read the URL stream in.
// Sticky at the top of the page (owner, 2026-11-05), glass, so the page shows
// through softly as it scrolls under it. Scrolling down folds row 2 up under
// row 1, scrolling up brings it back (owner, 2026-11-06; header-fold.tsx):
// row 2 slides up inside its own clip and the glass (a layer behind both
// rows) moves up with it, so only transform and opacity change and the
// header keeps its height in the page. While folded the header lets clicks
// through below row 1. The height on screen is kept in --site-header-h for
// what must stay clear of it (globals.css, Desktop header).
export async function SiteHeader() {
  const t = await getT();
  return (
    <header className="group/header hidden md:sticky md:top-0 md:z-40 md:block data-folded:pointer-events-none">
      <HeaderFold />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 glass transition-[translate] motion-reduce:transition-none group-data-folded/header:-translate-y-(--site-header-fold)"
      />
      <div data-header-top="" className="pointer-events-auto relative">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 xl:flex-nowrap xl:gap-4">
          {/* The logo (36px) with the stage label beside it; py-1.5 keeps the link 48px high, as the name and label were, so the header keeps its height. */}
          <Link href="/" className="flex shrink-0 items-end gap-2 py-1.5">
            <LanautLogo className="h-9 w-auto" />
            <span className="text-xs leading-none text-foreground">{SITE_STAGE}</span>
          </Link>
          <div className="order-last basis-full xl:order-none xl:min-w-64 xl:flex-1 xl:basis-auto">
            <HeaderSearch />
          </div>
          <nav aria-label={t("Main")} className="ms-auto flex flex-wrap items-center justify-end gap-2 xl:shrink-0 xl:flex-nowrap">
            <Button asChild variant="secondary">
              <Link href="/lending">
                <Handshake aria-hidden />
                {t("Lending")}
              </Link>
            </Button>
            <TooltipProvider delayDuration={300}>
              <HeaderLink href="/queue" label={t("My queue")} icon={<ListOrdered aria-hidden className="size-4" />} />
              <HeaderLink href="/messages" label={t("Messages")} icon={<MessagesSquare aria-hidden className="size-4" />} unread />
            </TooltipProvider>
            <Suspense fallback={<UserSlotFallback />}>
              <UserSlot />
            </Suspense>
          </nav>
        </div>
      </div>
      <div data-header-fold="" className="relative overflow-clip">
        <div className="mx-auto max-w-6xl px-3 transition-[translate,opacity] motion-reduce:transition-none group-data-folded/header:-translate-y-full group-data-folded/header:opacity-0">
          <CategoryNav />
        </div>
      </div>
    </header>
  );
}
