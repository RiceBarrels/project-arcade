"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { activeTab, TABS, type TabKey } from "@/lib/nav";
import { NeedsYouBadge, NeedsYouSpoken } from "@/components/messages/unread-badge";
import { TAB_ICONS } from "./tab-icons";

/** A tab tapped whose page hasn't arrived by then (a navigation that never completed) stops showing as current. */
const CHOICE_MS = 10_000;
/** How long a tapped tab's icon is marked for its animation (longer than any of them: globals.css, Bottom nav). */
const POP_MS = 600;

/** The current tab's icon colour: the accessible primary (3:1 on the secondary pill; plain primary is 2:1). */
const CURRENT_ICON = "text-primary-strong";

/** Phone-only tab bar (hidden from md up). Rendered in the layout so it is in the static shell. */
export function BottomNav() {
  return <BottomNavBar active={activeTab(usePathname())} />;
}

/**
 * The bar itself, like a native app's tab bar: fixed to the bottom of the
 * screen, one equal cell per tab (three: Home, Lending, Messages; Me is a
 * round button in the top bar). The current tab sits on a pill in the
 * secondary colour, its label in the pill's own text colour; the other tabs
 * are in the body text colour (the bar is glass: muted text over what scrolls
 * under it is too faint).
 * The pill is one piece that slides to the tab chosen (globals.css, Bottom
 * nav), the moment it is tapped: the tab shows as current at once, and the
 * page follows when it has loaded. A cell pressed shows the pill's shape in
 * the muted colour, and presses in (press in globals.css); its icon plays
 * its own short animation (tab-icons.tsx), once per tap: never on load, and
 * not again when the bar comes back after a page without it. Also used as the
 * Suspense fallback (no current tab, no pill) and on the 404 page. Glass, no
 * visible border (globals.css; the 1px top border stays, transparent, so the
 * height is unchanged). Height is fixed (h-16 + 1px border + home indicator) and mirrored by --bottom-nav-h
 * in globals.css. Not shown on pages whose TopBar has a back button
 * (globals.css), which take its place.
 */
export function BottomNavBar({ active }: { active: TabKey | null }) {
  const t = useT();
  // The tab just tapped, shown as current until the page changes. Any change
  // of the current tab ends it (the tapped page arrived, or Back, a swipe or
  // a link went elsewhere), so an old choice never comes back; a navigation
  // that never completes gives up after CHOICE_MS.
  const [chosen, setChosen] = useState<{ key: TabKey } | null>(null);
  const [seen, setSeen] = useState(active);
  if (seen !== active) {
    setSeen(active);
    setChosen(null);
  }
  const shown = chosen?.key ?? active;
  const choiceTimer = useRef(0);
  const index = TABS.findIndex((tab) => tab.key === shown);
  // Tabs whose icon is playing its animation: marked on a tap, unmarked after
  // POP_MS (each on its own timer, so a quick second tap elsewhere cuts nothing).
  const [popping, setPopping] = useState<ReadonlySet<TabKey>>(() => new Set());
  const timers = useRef(new Map<TabKey, number>());
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(choiceTimer.current);
    };
  }, []);
  const pop = (key: TabKey) => {
    window.clearTimeout(timers.current.get(key));
    setPopping((prev) => new Set(prev).add(key));
    timers.current.set(
      key,
      window.setTimeout(() => {
        timers.current.delete(key);
        setPopping((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      }, POP_MS),
    );
  };
  return (
    <nav
      aria-label={t("Main")}
      data-bottom-nav=""
      className="fixed inset-x-0 bottom-0 z-50 border-t border-transparent glass pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] [view-transition-name:bottom-nav] md:hidden in-data-[keyboard=open]:hidden"
    >
      <div className="relative h-16">
        {/* The pill: one cell wide, moved a whole cell per tab (start to end, so it mirrors right to left). */}
        {index >= 0 && (
          <span
            aria-hidden
            data-slot="tab-pill"
            style={{ "--tab": index } as React.CSSProperties}
            className="pointer-events-none absolute inset-y-0 start-0 flex w-1/3 translate-x-[calc(var(--tab)*100%)] justify-center p-1.5 rtl:-translate-x-[calc(var(--tab)*100%)]"
          >
            <span className="size-full max-w-20 rounded-full bg-secondary" />
          </span>
        )}
        <ul className="relative grid h-full grid-cols-3">
          {TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.key];
            const on = tab.key === shown;
            return (
              <li key={tab.key} className="min-w-0">
                <Link
                  href={tab.href}
                  aria-current={tab.key === active ? "page" : undefined}
                  onClick={(e) => {
                    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    const choice = { key: tab.key };
                    setChosen(choice);
                    window.clearTimeout(choiceTimer.current);
                    choiceTimer.current = window.setTimeout(() => setChosen((c) => (c === choice ? null : c)), CHOICE_MS);
                    pop(tab.key);
                  }}
                  className="group press flex h-full items-center justify-center p-1.5 outline-none"
                >
                  {/* The pill's shape: pressed (muted) and focused (ring). On the pill, the label takes the pill's own
                      text colour (secondary-foreground); off it, the body text colour: the bar is glass, and muted
                      text over whatever scrolls under it can fall to 2.4:1 (4号's review, 2026-11-06). */}
                  <span
                    className={cn(
                      "flex size-full max-w-20 flex-col items-center justify-center gap-1 rounded-full text-xs leading-none transition-colors group-focus-visible:inset-ring-2 group-focus-visible:inset-ring-ring",
                      on ? "font-semibold text-secondary-foreground" : "font-medium text-foreground group-active:bg-muted group-data-pressed:bg-muted",
                    )}
                  >
                    <span className="relative">
                      <Icon on={on} pop={popping.has(tab.key)} className={cn("transition-colors", on && CURRENT_ICON)} />
                      {tab.key === "messages" && <TabUnread />}
                    </span>
                    {/* A long label (tl "Pagpapahiram") ends with an ellipsis inside its pill, not past it; the
                        whole word stays its name for screen readers (F36). */}
                    <span className="max-w-full truncate px-1">{t(tab.label)}</span>
                    {/* The badge's count for screen readers, after the name: "Messages, 3 chats need your attention". */}
                    {tab.key === "messages" && <NeedsYouSpoken />}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-hidden className="h-[env(safe-area-inset-bottom,0px)]" />
    </nav>
  );
}

/**
 * The Messages tab's badge (plan 4.9, owner round 4): the chats that need you, in red; nothing until there
 * are some. Only seen: screen readers hear the count after the label (NeedsYouSpoken).
 */
function TabUnread() {
  return <NeedsYouBadge spoken={false} className="pointer-events-none absolute -end-3 -top-1.5" />;
}
