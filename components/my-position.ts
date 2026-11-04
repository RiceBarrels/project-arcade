"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { roundTo, SORT_STEP, type LatLng } from "@/lib/location";

/*
 * The visitor's position, in this tab's memory only: never sent, stored, put
 * in a URL or in analytics (docs/copy-en.md section 37, privacy). One place
 * for the maps' "Your location" dot, Near me, the address step's "Use my
 * current location", the Nearest sort and Home's Near you row, so a position
 * given once is reused instead of asked for again.
 * - Home asks once it has loaded (askOnOpen): once per document, after the
 *   page's `load` and the welcome screens, silent whatever the answer. It
 *   doesn't ask by itself while this device holds "no" (pa:location-ask: a
 *   no, or an ask that got no answer), unless the browser reports the
 *   permission as granted.
 * - The buttons (readPosition, from a tap) always ask. A tap while Home's
 *   request is still open joins it: one request, one prompt.
 * - Watching starts only after a reading in this document succeeded, or when
 *   the browser already reports the permission as granted.
 */

export type MyPosition = { lat: number; lng: number; /** metres */ accuracy: number };
export type PositionError = "denied" | "unavailable" | "timeout";

/** "no": Home doesn't ask by itself (privacy page, the local storage list). It never holds a position. */
const KEY = "pa:location-ask";
/** Near me, Nearest: rough, a recent one if there is. */
const ROUGH: PositionOptions = { enableHighAccuracy: false, timeout: 10_000, maximumAge: 600_000 };
/**
 * Choosing a meeting place: high accuracy, at most 10 seconds old, which may take longer. Not 0 seconds: while
 * a map watches the position, some browsers answer a fresh request only with the watch's next reading, which a
 * device that isn't moving may not send.
 */
const PRECISE: PositionOptions = { enableHighAccuracy: true, timeout: 15_000, maximumAge: 10_000 };
/** Home's own ask. The browser's timeout; no timer of our own (the time a prompt is up isn't ours to cut). */
const ON_OPEN: PositionOptions = { ...ROUGH, timeout: 30_000 };
/** A tap joins a request still open for up to this long, and waits for it at most this long. */
const JOIN_MS = 30_000;

let current: MyPosition | null = null;
/** A reading in this document has succeeded: the browser has said yes. */
let allowed = false;
/** Home's ask has gone out, or is on its way, in this document. */
let askedOnOpen = false;
type Open = { run: Promise<MyPosition>; since: number; settled: boolean };
/** The one rough request in flight, shared (Home's ask, Near me, Nearest). */
let open: Open | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function skipAsk() {
  try {
    return localStorage.getItem(KEY) === "no";
  } catch {
    return false;
  }
}

function setSkipAsk(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, "no");
    else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: Home may ask again next time, which the browser's own rules then answer.
  }
}

/** The position can be asked for here: the API exists and the page is on https (or localhost). */
export const canAsk = () => "geolocation" in navigator && window.isSecureContext;

function remember(p: GeolocationPosition) {
  const next = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy };
  // The same reading again (a watch repeating itself): nothing changes, nothing re-renders.
  if (current && current.lat === next.lat && current.lng === next.lng && Math.round(current.accuracy) === Math.round(next.accuracy)) return;
  current = next;
  notify();
}

/** Forgets the position (permission withdrawn). */
export function forgetPosition() {
  if (!current) return;
  current = null;
  notify();
}

/** The last known position, or null (always null on the server, so prerendered pages hold no position). */
export function useMyPosition() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => null,
  );
}

/** One browser request. Its answer is always kept, even after a caller gave up waiting. */
function request(opts: PositionOptions): Promise<MyPosition> {
  return new Promise((resolve, reject: (e: PositionError) => void) => {
    navigator.geolocation.getCurrentPosition(
      (p) => {
        allowed = true;
        setSkipAsk(false);
        remember(p);
        resolve(current!);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          allowed = false;
          forgetPosition();
          setSkipAsk(true);
          return reject("denied");
        }
        reject(err.code === err.TIMEOUT ? "timeout" : "unavailable");
      },
      opts,
    );
  });
}

function track(run: Promise<MyPosition>): Open {
  const entry: Open = { run, since: Date.now(), settled: false };
  open = entry;
  const done = () => {
    entry.settled = true;
    if (open === entry) open = null;
  };
  run.then(done, done);
  return entry;
}

/** The answer, or "timeout" after ms (the request itself carries on, and its answer is kept). */
function within<T>(run: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = window.setTimeout(() => reject("timeout"), ms);
    run.then(
      (v) => {
        window.clearTimeout(id);
        resolve(v);
      },
      (e) => {
        window.clearTimeout(id);
        reject(e);
      },
    );
  });
}

/**
 * Asks for the position (call it from a tap). Our own limit as well as the
 * browser's: some never answer when the prompt is ignored. `precise`: a
 * high-accuracy reading (choosing a meeting place); otherwise a rough one, a
 * recent one if there is (Near me, Nearest). With nothing open it reaches
 * getCurrentPosition in the same task as the tap, so the tap still counts as
 * the gesture. A request still open (Home's) is joined, not repeated: its
 * no is this tap's no, and while its prompt is still up this tap waits for it.
 */
export async function readPosition({ precise = false }: { precise?: boolean } = {}): Promise<MyPosition> {
  if (!canAsk()) throw "unavailable";
  const joined = open && Date.now() - open.since < JOIN_MS ? open : null;
  if (joined) {
    const got = await within(joined.run, JOIN_MS).then(
      (p) => p,
      (e: PositionError) => e,
    );
    if (typeof got === "object") {
      if (!precise) return got;
      // A rough answer, and the browser now says yes: the precise reading follows without a prompt.
    } else if (got === "denied" || !joined.settled) throw got; // a no, or the prompt is still up
  }
  const run = request(precise ? PRECISE : ROUGH);
  if (!precise) track(run);
  return within(run, precise ? 17_000 : 12_000);
}

/** The browser's permission state where it tells (null where it can't: older browsers). */
export async function permissionState(): Promise<PermissionState | null> {
  try {
    return (await navigator.permissions?.query({ name: "geolocation" as PermissionName }))?.state ?? null;
  } catch {
    return null;
  }
}

/** Whether the browser already allows the position without a prompt (where it can tell). */
export const positionAllowed = async () => (await permissionState()) === "granted";

/**
 * The page has loaded (the `load` event and one frame), and the first-sign-in
 * welcome screens are closed (components/mobile/onboarding.tsx). For a
 * signed-in member the server's HTML holds [data-onboarding-gate]: that waits
 * until it has run and decided whether they show (data-onboarding-checked,
 * pa:onboarding-checked), since it can run after the load; then while they
 * are open (data-onboarding, until pa:onboarding-closed). Without the gate on
 * the page (a visitor not signed in, or a gate that didn't render) nothing more
 * is waited for: no welcome screens can open then.
 */
async function pageSettled() {
  if (document.readyState !== "complete") await new Promise((r) => window.addEventListener("load", r, { once: true }));
  await new Promise((r) => requestAnimationFrame(r));
  const root = document.documentElement;
  while (document.querySelector("[data-onboarding-gate]") && !root.hasAttribute("data-onboarding-checked"))
    await new Promise((r) => window.addEventListener("pa:onboarding-checked", r, { once: true }));
  while (root.hasAttribute("data-onboarding"))
    await new Promise((r) => window.addEventListener("pa:onboarding-closed", r, { once: true }));
}

/**
 * Home's own ask (components/catalogue/catalogue-tabs.tsx): once per
 * document, silent whatever the answer (nothing is shown for a no, a timeout
 * or no position found). The browser's own "denied" is left alone and nothing
 * is written. Otherwise "no" is written just before a prompt may show, so a
 * prompt closed, ignored or left open counts as no until an answer removes it.
 * A timeout or no position found removes it (the next load asks again), and a
 * timeout retries once only when the browser then reports "granted" (no second
 * prompt is possible). `signal`: Home was left (or hidden) before the ask went
 * out; it asks when shown again.
 */
export function askOnOpen(signal: AbortSignal) {
  if (askedOnOpen || !canAsk() || current) return;
  askedOnOpen = true;
  let sent = false;
  signal.addEventListener("abort", () => {
    if (!sent) askedOnOpen = false;
  });
  void (async () => {
    const state = await permissionState();
    if (signal.aborted) return;
    if (state === "denied") return; // the browser's own no: this load only, nothing written
    if (state !== "granted" && skipAsk()) return; // a no (or no answer) on this device before
    await pageSettled();
    // Read both again: a tap while the page loaded may have been refused, or its prompt closed (the key is "no").
    const now = await permissionState();
    if (signal.aborted || current || open || now === "denied") return;
    if (now !== "granted" && skipAsk()) return;
    sent = true;
    if (now !== "granted") setSkipAsk(true); // until an answer comes: no answer counts as no
    try {
      await track(request(ON_OPEN)).run;
    } catch (e) {
      if (e === "denied") return;
      setSkipAsk(false);
      if (e === "timeout" && (await permissionState()) === "granted") track(request(ON_OPEN)).run.catch(() => {});
    }
  })();
}

/** The position rounded (default 0.01 degree, about 1 km), the same object while readings round the same. */
export function useRoundedPosition(step = SORT_STEP): LatLng | null {
  const me = useMyPosition();
  const lat = me ? roundTo(me.lat, step) : null;
  const lng = me ? roundTo(me.lng, step) : null;
  return useMemo(() => (lat === null || lng === null ? null : { lat, lng }), [lat, lng]);
}

/**
 * Keeps the position up to date while `on` (a map showing it is on screen),
 * and stops when it goes off or the component unmounts (a tab switch, a page
 * left or hidden). It never asks by itself: it watches only once a reading in
 * this document has succeeded, or when the browser reports the permission as
 * already granted; otherwise it does nothing, whatever the caller passes.
 */
export function useWatchPosition(on: boolean) {
  const me = useMyPosition();
  // Re-checked when a reading has just given a position (allowed).
  const given = allowed && me !== null;
  useEffect(() => {
    if (!on || !("geolocation" in navigator)) return;
    let id: number | null = null;
    let live = true;
    const start = () => {
      if (!live || id !== null) return;
      id = navigator.geolocation.watchPosition(
        remember,
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            allowed = false;
            forgetPosition();
            setSkipAsk(true);
          }
        },
        { enableHighAccuracy: false, maximumAge: 60_000, timeout: 20_000 },
      );
    };
    if (allowed) start();
    else void positionAllowed().then((ok) => ok && start());
    return () => {
      live = false;
      if (id !== null) navigator.geolocation.clearWatch(id);
    };
  }, [on, given]);
}
