"use client";

import { useEffect } from "react";
import { visibleBackBar } from "@/components/mobile/nav-effects";

/**
 * Phones: while the on-screen keyboard is up, a full-screen column (a chat,
 * components/messages/chat-column.tsx) ends exactly on the keyboard's top
 * edge, so its last row (the composer) sits just above the keyboard, and the
 * fixed back bar stays at the top of the screen.
 *
 * The keyboard only shrinks the visual viewport. To show the field being
 * typed in, Safari (and Chrome on Android) also pans the view down, which
 * would carry the fixed bar off the top of the screen. So the column is made
 * as tall as the visible area from its own top (nothing below it is left to
 * reveal), the pan is put back (window.scrollTo(0, 0)), and if the browser
 * still keeps some of it, the bar is shifted down by that much so that, on
 * screen, it doesn't move at all (bars never move vertically). No animation:
 * it follows the keyboard's own movement event by event. The column gets
 * [data-keyboard] meanwhile. Everything set here is cleared when the
 * keyboard goes, and on cleanup (the page hidden or left).
 *
 * The listing form keeps its own lift for its step bar
 * (components/listing/wizard.tsx).
 */
export function useKeyboardLift(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const vv = window.visualViewport;
    const column = ref.current;
    if (!vv || !column) return;
    const phone = window.matchMedia("(width < 48rem)");
    let bar: HTMLElement | null = null;

    const clear = () => {
      column.style.flex = "";
      column.style.blockSize = "";
      column.removeAttribute("data-keyboard");
      if (bar) bar.style.transform = "";
      bar = null;
    };

    const fit = () => {
      // The same test as <html data-keyboard> (nav-effects.tsx): the visible area well below the layout's.
      if (!phone.matches || window.innerHeight - vv.height <= 150) return clear();
      if (window.scrollY !== 0 || vv.offsetTop > 0) window.scrollTo(0, 0);
      const pan = Math.max(0, vv.offsetTop);
      const top = column.getBoundingClientRect().top;
      column.style.flex = "none";
      column.style.blockSize = `${Math.max(0, Math.floor(vv.height + pan - top))}px`;
      column.setAttribute("data-keyboard", "");
      // The fixed part of the page's back bar (top-bar.tsx: the frame inside [data-back-bar]).
      const now = (visibleBackBar()?.firstElementChild as HTMLElement | null) ?? null;
      if (bar && bar !== now) bar.style.transform = "";
      bar = now;
      if (bar) bar.style.transform = pan > 0 ? `translateY(${pan}px)` : "";
    };

    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    phone.addEventListener("change", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
      phone.removeEventListener("change", fit);
      clear();
    };
  }, [ref]);
}
