"use client";

import { Suspense, useLayoutEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { CircleCheck, Gift, LayoutGrid } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { categories } from "@/lib/domain";
import { activeChip, chipHref, paramsFromSearch, type CatalogueParams } from "./params";

// Phone home band: one row of chips that scrolls sideways (docs/copy-en.md
// 31.3): All, Free, Ready to borrow, then the categories. The current one is
// marked; All (no category, no quick filter) brings the shelves back, or keeps
// a search across every category. Links: params.ts (chipHref). The desktop
// header has the same row (components/header/category-nav.tsx).

export function QuickChips() {
  return (
    <Suspense fallback={<ChipRow current={null} />}>
      <CurrentChips />
    </Suspense>
  );
}

function CurrentChips() {
  return <ChipRow current={paramsFromSearch(useSearchParams())} />;
}

function ChipRow({ current }: { current: CatalogueParams | null }) {
  const t = useT();
  const scroller = useRef<HTMLUListElement>(null);
  const active = current ? activeChip(current) : null;

  // Bring the marked chip into view (by the row's own scroll, never the page's).
  useLayoutEffect(() => {
    const s = scroller.current;
    const el = s?.querySelector<HTMLElement>("[aria-current=page]");
    if (!s || !el) return;
    const box = s.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const pad = 16;
    if (r.left < box.left + pad) s.scrollLeft -= box.left + pad - r.left;
    else if (r.right > box.right - pad) s.scrollLeft += r.right - (box.right - pad);
  }, [active]);

  const chips = [
    { key: "", label: t("All"), icon: <LayoutGrid aria-hidden /> },
    { key: "~free", label: t("Free"), icon: <Gift aria-hidden /> },
    { key: "~ready", label: t("Ready to borrow"), icon: <CircleCheck aria-hidden /> },
    ...categories.map((c) => ({ key: c.slug, label: t(c.name), icon: <CategoryIcon slug={c.slug} /> })),
  ];

  return (
    <nav aria-label={t("Quick filters")}>
      <ul
        ref={scroller}
        className="-mx-4 flex snap-x gap-2 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {chips.map((c) => {
          const marked = active === c.key;
          return (
            <li key={c.key || "all"} className="shrink-0 snap-start">
              <Button asChild variant={marked ? "default" : "outline"} size="sm" className="h-9">
                <Link href={chipHref(c.key, current)} aria-current={marked ? "page" : undefined}>
                  {c.icon}
                  {c.label}
                </Link>
              </Button>
            </li>
          );
        })}
        {/* Trailing spacer: keeps the last chip's end inset visible. */}
        <li aria-hidden className="w-px shrink-0" />
      </ul>
    </nav>
  );
}
