"use client";

import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, CircleCheck, Gift, LayoutGrid } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { activeChip, chipHref, paramsFromSearch, type CatalogueParams } from "@/components/catalogue/params";
import { categories } from "@/lib/domain";

// Desktop header row 2: every category (lib/domain; blocked ones are never in
// the list), linking to the catalogue on the home page filtered by it. One
// line only: when the labels don't fit (long languages, narrow windows) the
// row scrolls sideways, with arrow buttons at the edge that has more. After
// "All" come the two quick filters (Free, Ready to borrow; /?free=1 / ?ready=1),
// as on the phone home page. On the home page the current choice is marked
// and the links keep the current search and List / Map tab
// (components/catalogue/params.ts, chipHref).

/** null: not on the home page, so nothing is marked. "": All. "~free" / "~ready": a quick filter. */
type Active = string | null;

export function CategoryNav() {
  const t = useT();
  return (
    <nav aria-label={t("Categories")}>
      <Suspense fallback={<Row current={null} />}>
        <CurrentCategory />
      </Suspense>
    </nav>
  );
}

function CurrentCategory() {
  const t = useT();
  const pathname = usePathname();
  const params = useSearchParams();
  if (pathname !== localePath("/", t.locale)) return <Row current={null} />;
  return <Row current={paramsFromSearch(params)} />;
}

function Row({ current }: { current: CatalogueParams | null }) {
  const active: Active = current ? activeChip(current) : null;
  const t = useT();
  const scroller = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ start: false, end: false });

  // Which edges have more to scroll to. scrollLeft runs 0 → -max in RTL.
  const measure = useCallback(() => {
    const s = scroller.current;
    if (!s) return;
    const max = s.scrollWidth - s.clientWidth;
    const pos = Math.abs(s.scrollLeft);
    setMore({ start: pos > 1, end: pos < max - 1 });
  }, []);

  useEffect(() => {
    const s = scroller.current;
    if (!s) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(s);
    s.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      s.removeEventListener("scroll", measure);
    };
  }, [measure]);

  // Bring the marked category into view (by the row's own scroll, never the page's).
  useLayoutEffect(() => {
    const s = scroller.current;
    const el = s?.querySelector<HTMLElement>("[aria-current=page]");
    if (!s || !el) return;
    const box = s.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const pad = 48;
    if (r.left < box.left + pad) s.scrollLeft -= box.left + pad - r.left;
    else if (r.right > box.right - pad) s.scrollLeft += r.right - (box.right - pad);
  }, [active]);

  const page = (towardEnd: boolean) => {
    const s = scroller.current;
    if (!s) return;
    const rtl = getComputedStyle(s).direction === "rtl";
    const step = s.clientWidth * 0.75;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    s.scrollBy({ left: (towardEnd !== rtl ? 1 : -1) * step, behavior: reduce ? "auto" : "smooth" });
  };

  const items = [
    { slug: "", name: t("All") },
    { slug: "~free", name: t("Free") },
    { slug: "~ready", name: t("Ready to borrow") },
    ...categories.map((c) => ({ slug: c.slug, name: t(c.name) })),
  ];
  const icon = (slug: string) =>
    slug === "" ? (
      <LayoutGrid aria-hidden />
    ) : slug === "~free" ? (
      <Gift aria-hidden />
    ) : slug === "~ready" ? (
      <CircleCheck aria-hidden />
    ) : (
      <CategoryIcon slug={slug} />
    );

  return (
    <div className="relative">
      <ul
        ref={scroller}
        className="flex gap-2 overflow-x-auto overscroll-x-contain px-1 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((c) => {
          const marked = active === c.slug;
          return (
            <li key={c.slug || "all"} className="shrink-0">
              <Link
                href={chipHref(c.slug, current)}
                aria-current={marked ? "page" : undefined}
                className={buttonVariants({ variant: marked ? "default" : "ghost", size: "sm" })}
              >
                {icon(c.slug)}
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
      {/* Mouse helpers only: keyboard users tab through the links, which scroll into view by themselves. */}
      {more.start && <EdgeButton side="start" onClick={() => page(false)} />}
      {more.end && <EdgeButton side="end" onClick={() => page(true)} />}
    </div>
  );
}

function EdgeButton({ side, onClick }: { side: "start" | "end"; onClick: () => void }) {
  const Icon = side === "start" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={onClick}
      className={`${buttonVariants({ variant: "outline", size: "icon-sm" })} absolute inset-y-0 my-auto ${side === "start" ? "start-0" : "end-0"}`}
    >
      <Icon className="rtl:-scale-x-100" />
    </button>
  );
}
