"use client";

import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { BarFrame, BarTitle } from "@/components/mobile/top-bar";
import { useLocale, useT } from "@/i18n/client";
import { LOCALE_INFO } from "@/i18n/config";

/*
 * BodyHeader: the heading block at the top of a page's body (title,
 * description, and the page's main action), like Lending's:
 *
 *   <BodyHeader>
 *     <BodyHeaderTitle>Lending</BodyHeaderTitle>
 *     <BodyHeaderDescription>What you have lent out...</BodyHeaderDescription>
 *     <BodyHeaderButton asChild size="lg" short="List">
 *       <Link href="/lending/new"><Plus aria-hidden />List your gear</Link>
 *     </BodyHeaderButton>
 *   </BodyHeader>
 *
 * Title, description and anything else stack; a BodyHeaderButton sits
 * beside them from sm up and under them on phones; a BodyHeaderMedia (a
 * thumbnail) sits before them (globals.css, BodyHeader layout; a page can
 * lay its header out itself with className, e.g. the profile cards).
 * BodyHeaderButton is a Button (same variants, sizes, asChild) with a
 * `short` label, which must appear word for word in its full label (the
 * visible text is part of the accessible name, WCAG 2.5.3; one that doesn't
 * is ignored and the full label shows).
 *
 * Phones, like an app's large title: when the title has scrolled fully under
 * the top bar (components/mobile/top-bar.tsx), it docks in the bar: in the
 * site name's place (which makes way), or after the back button. The bar
 * shows the title's own content, or `bar` when the page gives one (a thread
 * shows only the other person's name). When a BodyHeaderButton has scrolled
 * under the bar, it docks at the bar's end as a round-ended copy: its icon
 * and its `short` label (its full label without one). When the labels would
 * leave the docked title less than 6rem (measured, so any language and any
 * name length), every docked button shows its icon alone. The accessible
 * name is always the full label. Several dock side by side: each has its own
 * place, the first to dock at the end, so nothing already in the bar moves.
 * position="left" docks a button at the bar's start instead, after the back
 * button (or in the site name's place) and before the title, in DOM order:
 * [back] [left buttons] [title] [right buttons]. Left and right are logical
 * (start and end), so they mirror on right-to-left pages like everything else.
 * Scrolling back undocks them along the same path. The motion is in
 * globals.css (Motion, BodyHeader docking): a docking item rises in from the
 * bar's lower edge, where the original went under, and the site name rises
 * out of its way; transitions, so a quick scroll back reverses from wherever
 * they are, and nothing is ever left half-way when the finger stops. A page
 * shown already scrolled (back, reload, a link to an anchor) starts in its
 * final state, with no motion (data-dock-instant).
 *
 * The docked title is a copy for sight only (aria-hidden, inert; the h1
 * stays the page heading). A docked link is a real link to the same place;
 * a docked button presses the original (so a dialog trigger opens its
 * dialog) and carries its state (disabled, aria-haspopup, aria-expanded,
 * aria-controls, title). Undocked buttons are inert; one that has focus
 * hands it to its original before it undocks. The docked row runs in the
 * page's direction, whatever the header sits in. From md up nothing docks:
 * the header is just a header.
 *
 * What is docked is not React state: it is read from the page and written
 * straight onto the elements (data-docked, inert, aria-hidden, and on the
 * header data-title-docked / data-start-docked), never with a render. A
 * page's first state has to be in place before its first frame, which for a
 * link is the moment React's page view transition takes its picture; a
 * render forced then (flushSync) would cancel that transition. Writing the
 * attributes needs no render, so nothing here ever waits on React or
 * interrupts it.
 */

const TITLE = "title";
const NONE: ReadonlySet<string> = new Set();
/** A docked title narrower than this makes every docked button icon-only. */
const MIN_TITLE_REM = 6;

type ButtonEntry = {
  children: ReactNode;
  asChild: boolean;
  position: "left" | "right";
  variant: React.ComponentProps<typeof Button>["variant"];
  short?: string;
  ariaLabel?: string;
  ref: RefObject<HTMLElement | null>;
};

type BodyHeaderContext = {
  /** Watches `el` for scrolling under the bar; returns the cleanup. */
  observe(el: Element, key: string): () => void;
  setTitle(title: BarTitleContent | null): void;
  setButton(key: string, entry: ButtonEntry | null): void;
};

/** What the bar shows for the title: its content, and the text's own direction and language. */
type BarTitleContent = { content: ReactNode; dir?: string; lang?: string };

const Ctx = createContext<BodyHeaderContext | null>(null);

/** The element that scrolls `el` (the phone content area, or another scroll box such as the 404 page's). */
function scrollerOf(el: Element | null | undefined): Element | null {
  for (let n = el?.parentElement; n; n = n.parentElement) {
    const o = getComputedStyle(n).overflowY;
    if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight) return n;
  }
  return document.scrollingElement;
}

/** Moves focus to an element that may not take focus by itself (a heading), without scrolling. */
function focusQuietly(el: Element | undefined) {
  if (!(el instanceof HTMLElement)) return;
  if (!el.hasAttribute("tabindex") && el.tabIndex < 0) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/** Whether focus can land on it: not hidden (visibility, display) and not inert. */
function canFocus(el: HTMLElement) {
  return el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible" && !el.closest("[inert]");
}

/** The first heading after the header that is on screen (a step-by-step form's current step), or undefined. */
function nextHeading(root: HTMLElement) {
  return [...(root.closest("main") ?? document).querySelectorAll<HTMLElement>("h2")].find(
    (h) => root.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING && canFocus(h),
  );
}

/** A [data-body-header-docked] marker beside this header, on the page shown (not one kept hidden). */
function markedCollapsed(root: HTMLElement) {
  return !!root.parentElement?.querySelector("[data-body-header-docked]") && !root.closest("[style*='display: none']");
}

function sameSet(a: ReadonlySet<string>, b: ReadonlySet<string>) {
  return a.size === b.size && [...a].every((k) => b.has(k));
}

export function BodyHeader({ className, children, ...props }: React.ComponentProps<"header">) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const t = useT();
  const page = LOCALE_INFO[useLocale()];
  const [title, setTitle] = useState<BarTitleContent | null>(null);
  const [buttons, setButtons] = useState<ReadonlyMap<string, ButtonEntry>>(new Map());
  const [order, setOrder] = useState<string[]>([]);
  // Docked labels: measured with their text ("measure"), then kept ("text") or dropped ("icon").
  const [fit, setFit] = useState<"measure" | "text" | "icon">("measure");
  const rootRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const barTitleRef = useRef<HTMLParagraphElement>(null);
  const targets = useRef(new Map<Element, string>());
  const buttonsRef = useRef(buttons);
  const io = useRef<IntersectionObserver | null>(null);
  /** What is docked now (shown by paint(), not rendered). */
  const docked = useRef<ReadonlySet<string>>(NONE);
  /** A step-by-step form past its first step (a [data-body-header-docked] marker beside this header). */
  const collapsed = useRef(false);

  useLayoutEffect(() => {
    buttonsRef.current = buttons;
  }, [buttons]);

  /** What is under the bar right now: every watched element whose bottom is above the bar's lower edge. */
  const measure = useCallback((): ReadonlySet<string> => {
    const frame = frameRef.current;
    if (!frame || frame.getClientRects().length === 0) return NONE; // md and up: the bar isn't there
    const under = new Set<string>();
    // Collapsed: everything is in the bar, wherever the page is scrolled.
    if (collapsed.current) {
      targets.current.forEach((key) => under.add(key));
      return under;
    }
    const edge = frame.getBoundingClientRect().bottom;
    targets.current.forEach((key, el) => {
      const r = el.getBoundingClientRect();
      if (r.height > 0 && r.bottom <= edge + 0.5) under.add(key);
    });
    return under;
  }, []);
  const heading = useCallback(() => [...targets.current].find(([, key]) => key === TITLE)?.[0], []);
  /** Shows the docked state on the elements as they are now (new ones included). */
  const paint = useCallback(() => {
    const root = rootRef.current;
    const frame = frameRef.current;
    if (!root || !frame) return;
    const now = docked.current;
    let lead = false;
    frame.querySelectorAll<HTMLElement>("[data-dock-key]").forEach((slot) => {
      const on = now.has(slot.dataset.dockKey ?? "");
      slot.toggleAttribute("data-docked", on);
      slot.inert = !on;
      if (on && slot.closest("[data-dock-lead]")) lead = true;
    });
    // The title docks only once its text is in the bar: BodyHeaderTitle hands
    // it over in a render after the first commit, which React holds back
    // while a page transition starts, so an arrival already scrolled (a link
    // to an anchor) would otherwise show an empty docked title first.
    const title = barTitleRef.current;
    const titleOn = now.has(TITLE) && !!title && !title.hasAttribute("data-title-pending");
    if (title) {
      title.toggleAttribute("data-docked", titleOn);
      title.inert = !titleOn;
      if (titleOn) title.removeAttribute("aria-hidden");
      else title.setAttribute("aria-hidden", "true");
    }
    root.toggleAttribute("data-title-docked", titleOn);
    root.toggleAttribute("data-start-docked", lead);
    root.toggleAttribute("data-collapsed", collapsed.current);
    // Once collapsed, kept: the collapse's transitions (globals.css) reach only this
    // header, never another one's buttons and their press feedback.
    if (collapsed.current) root.setAttribute("data-collapsible", "");
  }, []);
  /** Reads what is under the bar and shows it. */
  const sync = useCallback(() => {
    const now = measure();
    if (sameSet(docked.current, now)) return;
    docked.current = now;
    // Undocked while it has focus (scrolled back, or the bar gone from md up):
    // a docked button hands focus to its original, the title to the page
    // heading, before the copy turns inert and would drop it.
    const frame = frameRef.current;
    const active = document.activeElement;
    if (frame && active && frame.contains(active)) {
      const key = active.closest<HTMLElement>("[data-dock-key]")?.dataset.dockKey;
      if (key && !now.has(key)) buttonsRef.current.get(key)?.ref.current?.focus({ preventScroll: true });
      else if (!key && !now.has(TITLE)) focusQuietly(heading());
    }
    paint();
  }, [measure, heading, paint]);
  /**
   * The docked title, pressed: back to the top (instant under Reduce Motion),
   * focus on the page heading. Collapsed, that heading is hidden: focus goes to
   * the current step's heading instead (the first one after the header), or
   * stays where it is when there is none.
   */
  const toTop = useCallback(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = rootRef.current;
    scrollerOf(root)?.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    focusQuietly(collapsed.current && root ? nextHeading(root) : heading());
  }, [heading]);

  const ctx = useMemo<BodyHeaderContext>(
    () => ({
      observe(el, key) {
        targets.current.set(el, key);
        io.current?.observe(el);
        return () => {
          targets.current.delete(el);
          io.current?.unobserve(el);
        };
      },
      setTitle,
      setButton(key, entry) {
        setButtons((prev) => {
          const next = new Map(prev);
          if (entry) next.set(key, entry);
          else next.delete(key);
          return next;
        });
      },
    }),
    [],
  );

  // Shown (first render, or the page shown again by Back): take the state the
  // page is in, with no motion, before it is painted. The first reading waits
  // for the rest of this commit: Next resets the content area's scroll in an
  // ancestor's layout effect, which runs after this one. For a link, that
  // commit happens inside React's page view transition, and the microtask
  // still comes before the transition's picture of the new page. A second
  // reading on the next frame catches a scroll restored later, while
  // transitions are still off.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.setAttribute("data-dock-instant", ""); // before anything is measured, so no transition starts
    // A form opened past its first step starts collapsed: its content shown again
    // (the server-HTML rule in globals.css stops) only to be measured, then
    // collapsed by paint() below, all before this frame is painted.
    collapsed.current = markedCollapsed(root);
    if (collapsed.current) {
      root.setAttribute("data-collapsible", "");
      root.style.setProperty("--body-header-h", `${root.offsetHeight}px`);
    }
    let live = true;
    queueMicrotask(() => live && sync());
    let second = 0;
    // Motion back on from the frame after; a title under the bar still waiting
    // for its text (paint()) docks first, without motion (a second at most).
    let wait = 60;
    const settle = () => {
      if (docked.current.has(TITLE) && barTitleRef.current?.hasAttribute("data-title-pending") && --wait > 0)
        second = requestAnimationFrame(settle);
      else root.removeAttribute("data-dock-instant");
    };
    const first = requestAnimationFrame(() => {
      sync();
      second = requestAnimationFrame(settle);
    });
    return () => {
      live = false;
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
      root.removeAttribute("data-dock-instant");
    };
  }, [sync]);

  // A step-by-step form (the listing form on phones) collapses this header
  // past its first step: it renders <span data-body-header-docked hidden />
  // beside it. The title and buttons then stay in the bar, and the header
  // itself leaves (globals.css, BodyHeader collapse): its content fades and
  // slides toward the start while the space it took closes (a negative
  // margin as tall as the header, so what follows rises with it). Its
  // height is kept in --body-header-h for that.
  useEffect(() => {
    const root = rootRef.current;
    const host = root?.parentElement;
    if (!root || !host) return;
    const height = new ResizeObserver(() => root.style.setProperty("--body-header-h", `${root.offsetHeight}px`));
    height.observe(root);
    const watch = new MutationObserver(() => {
      const now = markedCollapsed(root);
      if (now === collapsed.current) return;
      collapsed.current = now;
      sync();
      paint();
      // Focus inside the leaving block goes to the title in the bar.
      const active = document.activeElement;
      if (now && active && root.contains(active) && !frameRef.current?.contains(active))
        barTitleRef.current?.querySelector("button")?.focus({ preventScroll: true });
    });
    watch.observe(host, { childList: true, subtree: true });
    return () => {
      height.disconnect();
      watch.disconnect();
    };
  }, [sync, paint]);

  // After every render: elements rendered since (a button registered, a
  // remount) take the docked state too. React never sets these attributes
  // after an element's first render, so it never undoes them.
  useLayoutEffect(() => paint());

  // Scrolling: an observer whose area starts at the bar's lower edge reports
  // each crossing; the state is then read from the page as it is.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let observer: IntersectionObserver | null = null;
    const start = () => {
      observer?.disconnect();
      observer = null;
      io.current = null;
      if (frame.getClientRects().length === 0) return;
      const edge = Math.round(frame.getBoundingClientRect().bottom);
      observer = new IntersectionObserver(sync, { rootMargin: `${-edge}px 0px 0px 0px` });
      io.current = observer;
      targets.current.forEach((_, el) => observer?.observe(el));
    };
    // Labels or room changed: lay the docked buttons out with their text again
    // and measure. A plain update, which React renders when it is free (never
    // forced through while a page transition is starting).
    const remeasure = () => setFit("measure");
    // Also when the bar's size changes (rotation, safe area) or it comes and
    // goes (phone vs md): the docking edge, the order and the room all change.
    const resize = new ResizeObserver(() => {
      start();
      sync();
      if (frame.getClientRects().length > 0) remeasure(); // a hidden bar (md up, a page left for another) has nothing to measure
    });
    resize.observe(frame);
    start();
    // Web fonts change label widths once they load.
    let live = true;
    document.fonts?.ready.then(() => live && remeasure());
    return () => {
      live = false;
      resize.disconnect();
      observer?.disconnect();
      io.current = null;
    };
  }, [sync]);

  // New or changed buttons: measure again.
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the layout below depends on the buttons just registered
    setFit("measure");
  }, [buttons]);

  // The measuring pass: each button's place in the bar (the first to dock,
  // the highest in the header, on one row the last, at the end) and whether
  // their labels leave the title enough room.
  useLayoutEffect(() => {
    if (fit !== "measure") return;
    const keys = [...buttons.keys()];
    const top = (k: string) => buttons.get(k)?.ref.current?.getBoundingClientRect().top ?? 0;
    const sorted = keys
      .filter((k) => buttons.get(k)?.position !== "left")
      .map((k, i) => ({ k, i, t: top(k) }))
      .sort((a, b) => b.t - a.t || a.i - b.i)
      .map((x) => x.k);
    const frame = frameRef.current;
    const room = barTitleRef.current?.getBoundingClientRect().width ?? 0;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const fits = !frame || frame.getClientRects().length === 0 || keys.length === 0 || room >= MIN_TITLE_REM * rem;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- measured from the laid-out bar, before paint
    setOrder((prev) => (prev.length === sorted.length && prev.every((k, i) => k === sorted[i]) ? prev : sorted));
    setFit(fits ? "text" : "icon");
  }, [fit, buttons]);

  const titleText = textOf(title?.content).trim();
  const slots = order.filter((k) => buttons.has(k));
  const leftSlots = [...buttons.keys()].filter((k) => buttons.get(k)?.position === "left");
  // Rendered undocked (inert, the title also aria-hidden); paint() docks them.
  // These values never change between renders, so React writes them only when
  // it creates the element and never undoes paint()'s.
  const row = (keys: string[], name: string, lead?: boolean) => (
    <div
      data-dock-lead={lead ? "" : undefined}
      style={{ viewTransitionName: `${name}-${uid}` }}
      className="flex shrink-0 items-center gap-2 [view-transition-class:bar-item]"
    >
      {keys.map((k) => (
        <div key={k} data-dock="" data-dock-key={k} inert className="pointer-events-none data-docked:pointer-events-auto">
          <DockedButton entry={buttons.get(k)!} iconOnly={fit === "icon"} />
        </div>
      ))}
    </div>
  );

  return (
    <Ctx.Provider value={ctx}>
      <header ref={rootRef} data-slot="body-header" data-body-header="" className={className} {...props}>
        {children}
        {/* What docks: the bar's row again, over the bar, without a background,
            in the page's direction and language (the header may sit in a block
            with its own, e.g. a legal page shown in English). The gap stands in
            for the back button on pages that have one. */}
        <BarFrame
          ref={frameRef}
          transparent
          dir={page.dir}
          lang={page.htmlLang}
          data-slot="body-header-dock"
          className="fixed inset-x-0 top-0 z-40 md:hidden"
        >
          <span aria-hidden className="hidden size-11 shrink-0 [:root:has([data-back-bar]:not([style*='display:_none']_*))_&]:block" />
          {leftSlots.length > 0 && row(leftSlots, "bar-lead", true)}
          {/* Docked, the title is a button back to the top of the page, like tapping an
              iPhone's status bar: everything then undocks as the page scrolls. Not
              docked, it is a copy for sight only (aria-hidden, inert). */}
          <BarTitle
            ref={barTitleRef}
            aria-hidden
            inert
            data-dock=""
            data-title-pending={title ? undefined : ""}
            className="data-docked:pointer-events-auto"
          >
            {/* Named "{title}, back to top" in the page's language: the visible title
                first (WCAG 2.5.3), then what it does. The title's own direction is on
                this element, the one that cuts it, so a title in the other direction
                loses its end, not its start; it still lines up with the page's start. */}
            <button
              type="button"
              dir={title?.dir}
              aria-label={titleText ? t.ctx("docked title", "{title}, back to top", { title: titleText }) : undefined}
              onClick={toTop}
              className={`press block min-h-11 w-full truncate outline-none focus-visible:rounded-md focus-visible:inset-ring-2 focus-visible:inset-ring-ring ${
                page.dir === "rtl" ? "text-right" : "text-left"
              }`}
            >
              {title?.lang && title.lang !== page.htmlLang ? <span lang={title.lang}>{title.content}</span> : title?.content}
            </button>
          </BarTitle>
          {slots.length > 0 && row(slots, "bar-tools")}
          {/* Me's round button (top-bar.tsx) at the bar's end, on pages with the layout's bar (no back bar),
              unless a sign-in or sign-up form hides it: docked buttons sit before it. In the row, so the
              title's room (the fit above) counts it. */}
          <span
            aria-hidden
            className="size-11 shrink-0 [:root:has([data-back-bar]:not([style*='display:_none']_*))_&]:hidden [body:has([data-auth-steps]:not([style*='display:_none']_*))_&]:hidden"
          />
        </BarFrame>
      </header>
    </Ctx.Provider>
  );
}

export function BodyHeaderTitle({
  className,
  children,
  bar,
  ...props
}: React.ComponentProps<"h1"> & {
  /** What the top bar shows once docked, if not the title itself (a thread: the other person's name). */
  bar?: ReactNode;
}) {
  const ctx = useContext(Ctx);
  const ref = useRef<HTMLHeadingElement>(null);
  const dir = props.dir;
  useLayoutEffect(() => {
    const el = ref.current;
    return ctx && el ? ctx.observe(el, TITLE) : undefined;
  }, [ctx]);
  useLayoutEffect(() => {
    // The bar copy keeps the heading's direction (its dir="auto" for a name, or
    // the block it sits in, e.g. a legal page in English) and language. A `bar`
    // brings its own (a <bdi> name).
    const el = ref.current;
    const lang = el?.closest("[lang]")?.getAttribute("lang") ?? undefined;
    const own = dir ?? (el ? getComputedStyle(el).direction : undefined);
    ctx?.setTitle({ content: bar ?? children, dir: bar === undefined ? own : undefined, lang: bar === undefined ? lang : undefined });
  }, [ctx, children, bar, dir]);
  useLayoutEffect(() => () => ctx?.setTitle(null), [ctx]);
  return (
    <h1 ref={ref} data-slot="body-header-title" className={cn("text-4xl font-bold", className)} {...props}>
      {children}
    </h1>
  );
}

export function BodyHeaderDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="body-header-description" className={className} {...props} />;
}

/** A picture at the start of the header (a thumbnail), beside the title and what follows it. */
export function BodyHeaderMedia({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="body-header-media" className={className} {...props} />;
}

export function BodyHeaderButton({
  short,
  position = "right",
  className,
  ref: outerRef,
  ...props
}: React.ComponentProps<typeof Button> & {
  short?: string;
  /** Where it docks in the phone top bar: "right" (the end, default) or "left" (the start, before the title). Logical: mirrored right to left. */
  position?: "left" | "right";
}) {
  const ctx = useContext(Ctx);
  const key = useId();
  const ref = useRef<HTMLElement | null>(null);
  const { children, asChild = false, variant = "default" } = props;
  const ariaLabel = props["aria-label"];
  useLayoutEffect(() => {
    const el = ref.current;
    return ctx && el ? ctx.observe(el, key) : undefined;
  }, [ctx, key]);
  // Re-register only when something the docked copy uses changes, not on every
  // render with new children (a dialog trigger re-renders on each keystroke).
  const child = asChild ? Children.toArray(children).find(isValidElement) : undefined;
  const childProps = (child?.props ?? {}) as { children?: ReactNode; href?: unknown; "aria-label"?: unknown };
  const used = JSON.stringify([
    textOf(asChild ? childProps.children : children),
    String(childProps.href ?? ""),
    String(childProps["aria-label"] ?? ""),
    asChild,
    position,
    variant,
    short,
    ariaLabel,
  ]);
  const latest = useRef(children);
  useLayoutEffect(() => {
    latest.current = children;
  });
  useLayoutEffect(() => {
    ctx?.setButton(key, { children: latest.current, asChild, position, variant, short, ariaLabel, ref });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `used` stands for everything the copy reads
  }, [ctx, key, used]);
  useLayoutEffect(() => () => ctx?.setButton(key, null), [ctx, key]);
  const setRef = useCallback(
    (el: HTMLButtonElement | null) => {
      ref.current = el;
      assignRef(outerRef, el);
    },
    [outerRef],
  );
  // data-slot may be replaced by a wrapper (a dialog trigger passes its own);
  // data-body-header-button is what the layout looks for.
  return <Button ref={setRef} data-slot="body-header-button" className={className} {...props} data-body-header-button="" />;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/**
 * The plain text of some React content (a button's label). Children.toArray
 * also opens the lazy references that streamed server content arrives as.
 */
function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((c) => {
      if (typeof c === "string" || typeof c === "number") return String(c);
      if (isValidElement<{ children?: ReactNode }>(c)) return textOf(c.props.children);
      return "";
    })
    .join("");
}

/** An icon among a label's children: an svg, or a decorative (aria-hidden) icon component. */
function isIcon(node: ReactNode): node is ReactElement {
  if (!isValidElement<Record<string, unknown>>(node)) return false;
  return node.type === "svg" || (typeof node.type !== "string" && !!node.props["aria-hidden"]);
}

/** The original's state, kept in step on its docked copy. */
const MIRRORED = ["disabled", "aria-disabled", "aria-haspopup", "aria-expanded", "aria-controls", "title"] as const;

function useMirrored(ref: RefObject<HTMLElement | null>) {
  const [attrs, setAttrs] = useState<Partial<Record<(typeof MIRRORED)[number], string>>>({});
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const next: Partial<Record<(typeof MIRRORED)[number], string>> = {};
      for (const a of MIRRORED) {
        const v = el.getAttribute(a);
        if (v !== null) next[a] = v;
      }
      setAttrs((prev) => (MIRRORED.every((a) => prev[a] === next[a]) ? prev : next));
    };
    read();
    const watch = new MutationObserver(read);
    watch.observe(el, { attributes: true, attributeFilter: [...MIRRORED] });
    return () => watch.disconnect();
  }, [ref]);
  return attrs;
}

/**
 * A docked button: its icon(s) and its `short` label (its full label without
 * one, or when `short` isn't part of it), or its icon alone when the bar is
 * short of room, named with the full label. A link is a real link to the same
 * place; anything else presses the original.
 */
function DockedButton({ entry, iconOnly }: { entry: ButtonEntry; iconOnly: boolean }) {
  const { asChild, variant, short, ariaLabel } = entry;
  const mirrored = useMirrored(entry.ref);
  // An asChild button's element (a Link): open any lazy reference first.
  const child = asChild ? Children.toArray(entry.children).find(isValidElement) : undefined;
  const childProps = (child?.props ?? {}) as { children?: ReactNode; href?: unknown; "aria-label"?: unknown };
  const inner = asChild ? childProps.children : entry.children;
  // What shows is the original's text (or `short` when it is part of it); its
  // aria-label, when it has one, only names it.
  const visible = textOf(inner).trim();
  const childLabel = typeof childProps["aria-label"] === "string" ? childProps["aria-label"] : undefined;
  const label = (ariaLabel ?? childLabel ?? visible).trim();
  const icons = Children.toArray(inner).filter(isIcon);
  const shortFits = !!short && visible.toLocaleLowerCase().includes(short.toLocaleLowerCase());
  const text = shortFits ? short : visible;
  const onlyIcon = iconOnly && icons.length > 0;
  const content = (
    <>
      {icons}
      {text && <span className={onlyIcon ? "sr-only" : undefined}>{text}</span>}
    </>
  );
  const size = text && !onlyIcon ? "sm" : "icon";
  const state = {
    "aria-haspopup": mirrored["aria-haspopup"] as React.AriaAttributes["aria-haspopup"],
    "aria-expanded": mirrored["aria-expanded"] === undefined ? undefined : mirrored["aria-expanded"] === "true",
    "aria-controls": mirrored["aria-controls"],
    title: mirrored.title,
  };
  const disabled = mirrored.disabled !== undefined || mirrored["aria-disabled"] === "true";
  if (child && childProps.href != null) {
    // Only what is set: cloneElement copies an undefined over the link's own value.
    const set = Object.fromEntries(
      Object.entries({ "aria-label": label || undefined, ...state, "aria-disabled": disabled || undefined }).filter(([, v]) => v !== undefined),
    );
    return (
      <Button asChild variant={variant} size={size} className="rounded-full">
        {cloneElement(
          child as ReactElement<Record<string, unknown>>,
          {
            ...set,
            id: undefined, // never a second element with the original's id
            // A disabled original doesn't go anywhere, so neither does its copy.
            ...(disabled ? { onClick: (e: React.MouseEvent) => e.preventDefault() } : {}),
          },
          content,
        )}
      </Button>
    );
  }
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className="rounded-full"
      aria-label={label || undefined}
      disabled={disabled}
      {...state}
      onClick={(e) => pressOriginal(e.currentTarget, entry.ref.current)}
    >
      {content}
    </Button>
  );
}

/**
 * Presses the original for its docked copy. A dialog gives focus back to its
 * trigger when it closes, which scrolls that trigger back into view (it is
 * under the bar): the page would jump away from where it was and everything
 * would undock. So that one focus goes to the docked copy instead, and the
 * scroll position stays.
 */
function pressOriginal(copy: HTMLElement, original: HTMLElement | null) {
  if (!original) return;
  // The original can't take focus back (the header has collapsed): when its
  // dialog closes, focus goes to the docked copy instead of being lost.
  if (!canFocus(original)) {
    const watch = new MutationObserver(() => {
      if (original.getAttribute("aria-expanded") !== "false") return;
      watch.disconnect();
      // The dialog keeps focus while it animates out; once it is gone, focus
      // left on nothing (the body) goes to the copy. Focus put anywhere else on
      // purpose stays.
      const until = performance.now() + 2000;
      const check = () => {
        const at = document.activeElement;
        if (at && at !== document.body && at !== original) {
          if (at.closest("[role=dialog], [role=alertdialog]") && performance.now() < until) requestAnimationFrame(check);
          return;
        }
        if (copy.isConnected && !copy.closest("[inert]")) copy.focus({ preventScroll: true });
      };
      requestAnimationFrame(check);
    });
    watch.observe(original, { attributes: true, attributeFilter: ["aria-expanded"] });
    // Nothing opened (not a popup trigger): stop watching.
    setTimeout(() => original.getAttribute("aria-expanded") !== "true" && watch.disconnect(), 1000);
  } else if (original.getAttribute("aria-haspopup") === "dialog") {
    const scroller = scrollerOf(original);
    const top = scroller?.scrollTop ?? 0;
    // focus() scrolls its element into view after the focus event, so put the
    // position back once more right after it.
    const keep = () => {
      if (scroller) scroller.scrollTop = top;
    };
    original.addEventListener(
      "focus",
      () => {
        keep();
        if (copy.isConnected && !copy.closest("[inert]")) copy.focus({ preventScroll: true });
        queueMicrotask(keep);
      },
      { once: true },
    );
  }
  original.click();
}
