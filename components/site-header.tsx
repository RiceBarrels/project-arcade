import { Suspense } from "react";
import { ListOrdered, MessagesSquare, Handshake } from "lucide-react";
import { CategoryNav } from "@/components/header/category-nav";
import { Button } from "@/components/ui/button";
import { HeaderLink } from "@/components/header/header-link";
import { HeaderSearch } from "@/components/header/header-search";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserSlot, UserSlotFallback } from "@/components/user-slot";
import { Link } from "@/i18n/link";
import { getT } from "@/i18n/server";
import { SITE_NAME, SITE_STAGE } from "@/lib/site";

// Desktop and tablet header (md and up); phones get TopBar + BottomNav.
// The language and theme menus live in the footer (and the Language and Appearance pages).
// Row 1: name, search (on its own line below xl), then the actions, which
// may wrap at the narrowest widths in the longer languages. Row 2:
// the categories (components/header/category-nav.tsx). Static chrome
// prerenders; the signed-in slot and the parts that read the URL stream in.
export async function SiteHeader() {
  const t = await getT();
  return (
    <header className="hidden md:block">
      <div className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 xl:flex-nowrap xl:gap-4">
          <Link href="/" className="flex shrink-0 items-center">
            <span className="flex flex-col items-start text-start leading-none">
              <bdi className="text-xl font-bold">{SITE_NAME}</bdi>
              <span className="mt-1 text-xs text-muted-foreground">{SITE_STAGE}</span>
            </span>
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
              <HeaderLink href="/messages" label={t("Messages")} icon={<MessagesSquare aria-hidden className="size-4" />} />
            </TooltipProvider>
            <Suspense fallback={<UserSlotFallback />}>
              <UserSlot />
            </Suspense>
          </nav>
        </div>
      </div>
      <div className="border-b bg-background">
        <div className="mx-auto max-w-6xl px-3">
          <CategoryNav />
        </div>
      </div>
    </header>
  );
}
