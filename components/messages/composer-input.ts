"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

// Typing behaviour of the chat composer's text box (composer.tsx).

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

function subscribeFine(onChange: () => void) {
  const query = window.matchMedia(FINE_POINTER);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Whether a plain Enter sends: with a mouse or trackpad (a computer), yes;
 * on a touch screen, Enter adds a line and the Send button sends. False on
 * the server and during hydration.
 */
export function useEnterSends() {
  return useSyncExternalStore(
    subscribeFine,
    () => window.matchMedia(FINE_POINTER).matches,
    () => false,
  );
}

/**
 * The key press that sends: Enter where it sends (useEnterSends), or Ctrl or
 * Cmd + Enter anywhere (a tablet with a keyboard). Shift + Enter always adds
 * a line. Never while an input method is composing (Japanese, Chinese,
 * Korean): Chrome and Firefox mark the Enter that confirms a candidate with
 * isComposing; Safari ends the composition just before that keydown, which
 * then reports keyCode 229.
 */
export function isSendKey(e: React.KeyboardEvent<HTMLTextAreaElement>, enterSends: boolean) {
  if (e.key !== "Enter" || e.shiftKey || e.altKey) return false;
  if (e.nativeEvent.isComposing || e.keyCode === 229) return false;
  return e.metaKey || e.ctrlKey || enterSends;
}

let fieldSizing: boolean | null = null;

/**
 * The text box grows with its text, one line to eight, then scrolls (the
 * limits are in its classes). Browsers with field-sizing: content do it in
 * CSS; elsewhere (Firefox, older Safari) its height follows its scrollHeight
 * after every change of `value`.
 */
export function useAutogrow(ref: React.RefObject<HTMLTextAreaElement | null>, value: string) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    fieldSizing ??= CSS.supports("field-sizing", "content");
    if (fieldSizing) return;
    el.style.blockSize = "auto";
    el.style.blockSize = `${el.scrollHeight}px`;
  }, [ref, value]);
}
