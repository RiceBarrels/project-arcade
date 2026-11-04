"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/category-icon";
import { CheckField } from "@/components/check-field";
import { AddressField, type AddressChoice, type AddressFieldHandle, type AddressValue } from "@/components/listing/address-field";
import { AreaPreview } from "@/components/listing/area-preview";
import { QUESTIONS, REVIEW, Step, STEPS, useFullScreenSteps, usePhoneKnown, useStepFlow, type StepId } from "@/components/listing/wizard";
import { FocusStatus } from "@/components/focus-status";
import { createListing, discardListing, finishListing, updateListing } from "@/components/listing/actions";
import { usePhotoQueue } from "@/components/listing/photo-queue";
import { msg } from "@/i18n/msg";
import {
  DISCARD_ERROR,
  EDIT_ERROR,
  isListingPhoto,
  LISTING_ERROR,
  MAX_PHOTOS,
  PHOTO_LIMIT,
  PHOTOS_TOO_MANY,
  STATUS_LOCKED,
  validateListing,
  type ListingField,
} from "@/components/listing/shared";
import { PhotoPicker } from "@/components/photo-picker";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { BLOCKED_CATEGORIES, CONDITION_LABEL, categories, damageLabel, feeLabel, photoPublicUrl, WRITES_ENABLED, type Item } from "@/lib/domain";
import { parseCell, type Cell } from "@/lib/location";
import { createClient } from "@/lib/supabase/client";

type Field = ListingField;

/** After React has shown the latest state (a field's hidden values): the next frame, or a moment when frames are paused (a hidden tab). */
const afterRender = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
    setTimeout(resolve, 100);
  });
/** Translated messages, per field. */
type Errors = Partial<Record<Field, string>>;

// Element that receives focus for each field's error, in form order.
const FOCUS_TARGET: Record<Field, string> = {
  title: "title",
  category: "category",
  condition: "condition",
  photos: "photos",
  fee: "fee_amount",
  damage: "damage_price",
  address: "address",
  safety: "safety-ack",
};
const errorId = (field: Field) => `${field}-error`;

// The photos can't go on yet (docs/copy-en.md 38.3).
const PHOTOS_PREPARING = msg("Photos are still being prepared. One moment.");
const PHOTO_NOT_PREPARED = msg("Couldn't prepare this photo.");

// Phones: the step that asks for each field (components/listing/wizard.tsx); a step checks its own fields on Next.
const STEP_OF: Record<Field, StepId> = {
  photos: "photos",
  title: "title",
  category: "category",
  condition: "condition",
  fee: "pricing",
  damage: "damage",
  address: "address",
  safety: "review",
};
const ADDRESS = STEPS.indexOf("address");
const FIELDS_OF = (step: StepId) => (Object.keys(STEP_OF) as Field[]).filter((f) => STEP_OF[f] === step);
const IN_STEP_ORDER = (Object.keys(STEP_OF) as Field[]).sort((a, b) => STEPS.indexOf(STEP_OF[a]) - STEPS.indexOf(STEP_OF[b]));

/** The overview's answers, read from the form when it is shown. */
interface Answers {
  photos: string[];
  title: string;
  description: string;
  fee: string;
  damage: string;
  address: string;
}

/** A listing whose row exists (hidden) but whose photos aren't all attached yet. */
interface Draft {
  id: string;
  uid: string;
  blobs: Blob[];
  /** The photo list's entry per blob (components/listing/photo-queue.ts), for its upload state. */
  keys: string[];
  /** Uploaded path per photo, null while that one still has to go up. */
  paths: (string | null)[];
}

type Phase = null | { step: "photos" | "saving" } | { step: "upload"; n: number; total: number };

/** An existing listing to edit (its owner's own row, read on the server). */
export type ListingEdit = Pick<
  Item,
  | "id"
  | "owner_id"
  | "title"
  | "category"
  | "condition"
  | "description"
  | "is_free"
  | "fee_amount"
  | "fee_period"
  | "damage_price"
  | "damage_waived"
  | "photos"
  | "status"
  | "approx"
> & { location: AddressValue | null };

// Publishing (components/listing/actions.ts): photos are prepared in the
// browser first (metadata removed, components/listing/photos.ts), then the
// items row is created (hidden while photos are to come), the photos go
// straight to item-photos/<uid>/<item_id>/, and finishListing attaches them
// and makes the listing visible. If some photos fail, the row stays hidden
// and the person can try again or delete it. With WRITES_ENABLED off it
// validates, then shows a preview notice.
// Field names mirror public.items (damage_price, damage_waived, safety_ack, is_free, fee_amount, fee_period).
//
// With `edit`, the same form edits an existing listing (/item/<id>/edit): the
// fields start from the row, photos already on it can be removed, reordered and added to
// (prepared and uploaded the same way, into the listing's folder), and
// updateListing saves fields, photos and the Listed / Taken down choice in one
// update. While the item is out on loan its status is locked. The safety
// confirmation is asked again for every edit.
export function ListForm(props: { edit?: ListingEdit; nominatim?: boolean }) {
  // Next keeps this page (Activity) and shows it again on a later visit, state and all. A form that
  // finished (published or saved) starts over then, instead of showing its success view again; a
  // form left mid-way is kept as it was.
  const [round, setRound] = useState(0);
  const finished = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!finished.current) return;
      finished.current = false;
      setRound((r) => r + 1);
    },
    [],
  );
  return (
    <ListFormBody
      key={round}
      {...props}
      onFinished={() => {
        finished.current = true;
      }}
    />
  );
}

function ListFormBody({ edit, nominatim = false, onFinished }: { edit?: ListingEdit; nominatim?: boolean; onFinished: () => void }) {
  const t = useT();
  const [category, setCategory] = useState(edit?.category ?? "");
  const [condition, setCondition] = useState<string>(edit?.condition ?? "");
  const [pricing, setPricing] = useState<"free" | "fee">(edit && !edit.is_free ? "fee" : "free");
  const [feePeriod, setFeePeriod] = useState<"day" | "week" | "loan">(edit?.fee_period ?? "loan");
  const [damageWaived, setDamageWaived] = useState(edit?.damage_waived ?? false);
  const [safetyAck, setSafetyAck] = useState(false);
  const addressRef = useRef<AddressFieldHandle>(null);
  // The meeting place in use (the address field's onChange): null without a confirmed spot.
  const [place, setPlace] = useState<AddressChoice | null>(null);
  // Phones: the meeting place stopped the overview's Publish, so its step was opened: what it does on arrival.
  const revealPlace = useRef<"error" | "stopped" | null>(null);
  // The meeting place being checked (confirm() waits for its area and the area's name: a second or two
  // with Nominatim's spacing): Next, Done and Publish show they're busy (aria-busy, a spinner or
  // "Publishing…"), and a second press does nothing. Not disabled: focus stays on the pressed button.
  const [checking, setChecking] = useState(false);
  const checkingNow = useRef(false);
  // The server switched the wider area on (no neighbourhood or town name found): the field says so.
  const [autoWide, setAutoWide] = useState(false);
  // Edit only: photos already on the listing that stay, and the status to save.
  // Kept by the same test updateListing applies (once each), so an old path it
  // would refuse is left out here instead of failing every save.
  // The photos, in the listing's order (the cover first): prepared copies of new ones, and on an edit
  // the ones already on the listing (kept by the same test updateListing applies, once each).
  const photos = usePhotoQueue(
    edit
      ? [...new Set(edit.photos ?? [])].filter((p) => isListingPhoto(p, edit.owner_id, edit.id)).map((path) => ({ path, url: photoPublicUrl(path) ?? "" }))
      : [],
  );
  const [status, setStatus] = useState<"available" | "hidden">(edit?.status === "hidden" ? "hidden" : "available");
  const statusLocked = edit?.status === "on_loan";
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [phase, setPhase] = useState<Phase>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  // The new item's id, or "preview" with writes off.
  const [published, setPublished] = useState<string | null>(null);
  const draftRef = useRef<HTMLDivElement>(null);
  // The new listing's id, picked here and kept until createListing succeeds, so
  // a publish sent again after its answer was lost reuses the row it made.
  const pendingId = useRef<string | null>(null);
  // Set synchronously on the first press, so a double click can't start a
  // second publish before the busy state has rendered.
  const running = useRef(false);
  const once = async (work: () => Promise<void>) => {
    if (running.current) return;
    running.current = true;
    try {
      await work();
    } finally {
      running.current = false;
    }
  };
  const busy = phase !== null;
  const formRef = useRef<HTMLFormElement>(null);
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  // What to focus once the next render is on screen (an error's field, the draft notice): set
  // instead of committing state with flushSync after an await, which could cut a page slide short.
  const focusNext = useRef<string | null>(null);
  const [answers, setAnswers] = useState<Answers | null>(null);
  // The overview row whose step was opened from it (focus returns to its Edit button).
  const editedRow = useRef<StepId | null>(null);
  const [hasDescription, setHasDescription] = useState(!!edit?.description?.trim());

  function readAnswers(): Answers | null {
    const form = formRef.current;
    if (!form) return null;
    const f = new FormData(form);
    const text = (k: string) => String(f.get(k) ?? "").trim();
    // As cards and the item page show them (lib/domain.ts); nothing while the amount is empty.
    const amount = (k: string) => (text(k) !== "" && Number.isFinite(Number(text(k))) ? Number(text(k)) : null);
    const fee = amount("fee_amount");
    const damage = amount("damage_price");
    return {
      // The same previews as the photo step's (the prepared copies, the stored photos).
      photos: photos.items.map((m) => m.url).filter(Boolean),
      title: text("title"),
      description: text("description"),
      fee: pricing === "free" ? t("Free") : fee === null ? "" : feeLabel({ is_free: false, fee_amount: fee, fee_period: feePeriod }, t),
      damage: damageWaived || damage !== null ? damageLabel({ damage_price: damage ?? 0, damage_waived: damageWaived }, t) : "",
      address: text("address"),
    };
  }

  // Phones: one step at a time (components/listing/wizard.tsx); a listing being edited opens on the overview.
  const flow = useStepFlow({
    start: edit ? REVIEW : 0,
    motionRef: fieldsetRef,
    onShown(step, how) {
      if (step === REVIEW) setAnswers(readAnswers());
      // Arriving on the page (an edit opens on the overview): nothing moves.
      if (how === "init") return;
      // The step's question in view, below the fixed top bar (the scroller's own top padding), not just below 0.
      const form = formRef.current;
      const scroller = form?.closest<HTMLElement>("[data-app-scroll]");
      const below = scroller ? scroller.getBoundingClientRect().top + (parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0) : 0;
      if (form && form.getBoundingClientRect().top < below) form.scrollIntoView({ block: "start" });
      // Back on the overview after editing one of its rows: that row's Edit button, not the overview's heading.
      if (step === REVIEW && editedRow.current) {
        focusNext.current = `edit-${editedRow.current}`;
        editedRow.current = null;
      }
      // Opened by Publish: the field says again what to fix, now on screen, and focuses it.
      const reveal = step === ADDRESS ? revealPlace.current : null;
      revealPlace.current = null;
      if (reveal === "error") return void addressRef.current?.confirm();
      // An error's field wins over the step's heading.
      if (!focusNext.current) document.getElementById(`step-${STEPS[step]}`)?.focus({ preventScroll: true });
    },
  });

  // Phones: each step fills the screen, its buttons pinned at the bottom (above the keyboard).
  const barRef = useRef<HTMLDivElement>(null);
  useFullScreenSteps({ phone: flow.phone, step: flow.step, formRef, barRef });
  // The maps load only once on screen: on a phone the meeting place's step and the overview, from md up the
  // page (whose overview is hidden). Nothing before the screen size is known.
  const phone = usePhoneKnown();
  const placeShown = phone === false || (phone === true && flow.step === ADDRESS);
  const overviewShown = phone === true && flow.step === REVIEW;

  /** The public area others see for the meeting place in use: the field's, or (an edit whose spot is unchanged) the listing's own. */
  function areaCell(): Cell | null {
    if (!place) return null;
    const cell = place.wide ? place.wideCell : place.cell;
    if (cell) return cell;
    const saved = edit?.location;
    const unchanged =
      !!saved && Number(place.lat) === Number(saved.lat.toFixed(6)) && Number(place.lng) === Number(saved.lng.toFixed(6)) && place.wide === saved.wide;
    return unchanged && edit?.approx ? parseCell(edit.approx.lat, edit.approx.lng, edit.approx.step) : null;
  }

  useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    const el = document.getElementById(id);
    // Not before its step is on screen (a step change on its way shows it first, then this runs again).
    if (!el || el.getClientRects().length === 0) return;
    focusNext.current = null;
    el.focus();
  });

  /** Focus `id` once it is on screen; on a phone, open the step holding `field` first. */
  function focusField(field: Field, id: string) {
    focusNext.current = id;
    const at = STEPS.indexOf(STEP_OF[field]);
    if (flow.phone && at !== flow.step) flow.goTo(at, { fromReview: flow.step === REVIEW || flow.fromReview });
  }

  /**
   * Field errors (English source strings) shown and, unless `focus` is false (something else already has
   * it), focused, first problem first (on a phone, in its step).
   */
  function showErrors(next: Partial<Record<Field, string>>, focus = true) {
    setErrors(Object.fromEntries(Object.entries(next).map(([k, v]) => [k, t(v)])));
    if (!focus) return;
    // The first problem: in the steps' order on a phone, in the page's order from md up.
    const first = (flow.phone ? IN_STEP_ORDER : (Object.keys(FOCUS_TARGET) as Field[])).find((k) => next[k]);
    if (first) focusField(first, FOCUS_TARGET[first]);
  }

  /**
   * The meeting place checked by its field (components/listing/address-field.tsx). Not "ok": the field
   * shows why (an error, with focus on what to fix), or the address it just found for the spot, to
   * check. On a phone elsewhere than its step (the overview's Publish) that step opens to show it.
   */
  async function checkPlace() {
    checkingNow.current = true;
    setChecking(true);
    const res = await (addressRef.current?.confirm() ?? Promise.resolve("ok" as const)).finally(() => {
      checkingNow.current = false;
      setChecking(false);
    });
    if (res === "ok") return res;
    // The field's own error stands; the form's from an earlier try gives way.
    if (res === "error") setErrors((cur) => (cur.address ? Object.fromEntries(Object.entries(cur).filter(([k]) => k !== "address")) : cur));
    if (flow.phone && flow.step !== ADDRESS) {
      revealPlace.current = res;
      if (res === "stopped") focusNext.current = FOCUS_TARGET.address;
      flow.goTo(ADDRESS, { fromReview: flow.step === REVIEW || flow.fromReview });
    }
    return res;
  }

  /**
   * Publish and save: the meeting place first. A phone stops at it (its step shows what to fix). From
   * md up, after its error the other fields are checked too, so every problem shows at once, while
   * the field keeps the focus; after "stopped" (the address just found, to check) nothing else is said.
   * A phone also stops when the person moved to another step meanwhile (the check can take a second or
   * two). Then the form's values are read: only now, once the field has shown what confirm() found
   * (the area's name), so it goes with them. null: stop.
   */
  async function placeBeforeSubmit(): Promise<{ place: "ok" | "error"; f: FormData } | null> {
    const at = here();
    const res = await checkPlace();
    if (res === "stopped" || (res === "error" && flow.phone)) return null;
    if (!stillHere(at, flow.phone)) return null;
    await afterRender();
    const form = formRef.current;
    return form ? { place: res, f: new FormData(form) } : null;
  }

  /** Where the person is now: the flow's place in its history and the page's address. */
  function here() {
    return { position: flow.position(), path: window.location.pathname };
  }

  /**
   * Still where a press started, after a wait (the meeting place's check takes a second or two): the
   * same page, the form still on screen (Next keeps a left page hidden), and on a phone (`step`) the
   * same step. Else that press no longer applies: a step entry must never land on another page.
   */
  function stillHere(at: ReturnType<typeof here>, step: boolean) {
    const form = formRef.current;
    if (!form?.isConnected || !form.checkVisibility() || window.location.pathname !== at.path) return false;
    return !step || flow.position() === at.position;
  }

  /** Why the photos can't go on yet (an English source string), or null. */
  function photosNotReady() {
    if (photos.items.some((m) => m.status === "preparing")) return PHOTOS_PREPARING;
    if (photos.items.some((m) => m.status === "error")) return PHOTO_NOT_PREPARED;
    return null;
  }

  /** Next (or Done) on a phone: this step's answers checked, then the next step (or back to the overview). */
  async function next() {
    const form = formRef.current;
    if (!form || busy || checkingNow.current) return;
    const id = STEPS[flow.step];
    // The meeting place: a spot in use and its address (the field says what's missing), checked before going on.
    // The check can take a second or two: if the person moved meanwhile (Back), this press no longer applies.
    if (id === "address") {
      const at = here();
      if ((await checkPlace()) !== "ok" || !stillHere(at, true)) return;
    }
    const f = new FormData(form);
    const count = photos.items.length;
    const { errors: all } = validateListing(formInput(f), Math.min(count, MAX_PHOTOS));
    if (count > MAX_PHOTOS) all.photos = PHOTOS_TOO_MANY;
    if (!all.photos && photosNotReady()) all.photos = photosNotReady()!;
    const mine = FIELDS_OF(id).filter((k) => all[k]);
    if (mine.length) return showErrors(Object.fromEntries(mine.map((k) => [k, all[k]])));
    setErrors((cur) => Object.fromEntries(Object.entries(cur).filter(([k]) => !FIELDS_OF(id).includes(k as Field))));
    if (flow.fromReview) return flow.back();
    flow.goTo(flow.step + 1);
  }

  /**
   * Done: the steps' history entries go first (back to the page's own entry, silently), then the
   * success view, so one Back leaves the page.
   */
  async function finish(id: string) {
    await flow.leave();
    setPublished(id);
    onFinished();
  }

  /** Error text that replaces the progress line and takes focus via role=alert. */
  function fail(message: string) {
    setPhase(null);
    setFormError(message);
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || draft) return;
    // Enter on a phone's step goes on to the next step; only the overview publishes.
    if (flow.phone && flow.step !== REVIEW) return void next();
    // The form's values are read after the meeting place is checked (placeBeforeSubmit).
    void once(() => (edit ? save(edit) : publish()));
  }

  function formInput(f: FormData) {
    return {
      title: f.get("title"),
      category,
      condition,
      description: f.get("description"),
      pricing,
      fee_amount: f.get("fee_amount"),
      fee_period: feePeriod,
      damage_price: f.get("damage_price"),
      damage_waived: damageWaived,
      // The meeting address and the point the address field found for it (components/listing/address-field.tsx).
      address: f.get("address"),
      lat: f.get("lat"),
      lng: f.get("lng"),
      wide: f.get("wide") === "on",
      // The area name the browser found for a public cell, if any (the server checks it as typed input).
      area_label: f.get("area_label"),
      area_cell: f.get("area_cell"),
      safety_ack: safetyAck,
    };
  }

  /** Edit: new photos up into the listing's folder, then one update; uploads are removed again if it fails. */
  async function save(item: ListingEdit) {
    // The meeting place first: the field shows what's missing, or the address just found for the spot.
    const checked = await placeBeforeSubmit();
    if (!checked) return;
    const { place, f } = checked;
    const input = formInput(f);
    const list = photos.items;
    const { errors: next } = validateListing(input, Math.min(list.length, MAX_PHOTOS));
    if (list.length > MAX_PHOTOS) next.photos = PHOTOS_TOO_MANY;
    if (!next.photos && photosNotReady()) next.photos = photosNotReady()!;
    setFormError("");
    // The field says itself what's wrong with the meeting place.
    if (place === "error") {
      delete next.address;
      return showErrors(next, false);
    }
    if (Object.keys(next).length > 0) return showErrors(next);
    setErrors({});
    if (!WRITES_ENABLED) return finish("preview");

    // New photos (already prepared) up into the listing's folder; the listing keeps the list's order.
    const storage = createClient().storage.from("item-photos");
    const added: string[] = [];
    const undo = () => (added.length ? storage.remove(added).catch(() => null) : null);
    const order: string[] = [];
    const fresh = list.filter((m) => !m.path && m.blob);
    for (const m of list) {
      if (m.path) {
        order.push(m.path);
        continue;
      }
      if (!m.blob) continue;
      setPhase({ step: "upload", n: added.length + 1, total: fresh.length });
      photos.patch(m.key, { status: "uploading" });
      const path = `${item.owner_id}/${item.id}/${crypto.randomUUID()}.jpg`;
      const { error } = await storage
        .upload(path, m.blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false })
        .catch(() => ({ error: true as const }));
      if (error) {
        photos.patch(m.key, { status: "ready" });
        await undo();
        // Storage refuses with a row-level security error past 150 files per person (supabase/12).
        return fail(typeof error === "object" && /row-level security/i.test(error.message) ? PHOTO_LIMIT : EDIT_ERROR);
      }
      photos.patch(m.key, { status: "ready" });
      added.push(path);
      order.push(path);
    }

    setPhase({ step: "saving" });
    const res = await updateListing(item.id, input, order, statusLocked ? undefined : status, t.locale).catch(() => null);
    // No answer (connection lost): the save may have gone through. Only this
    // save can have put the new uploads on the row, so the row tells.
    if (!res && added.length > 0 && (await rowHolds(item.id, item.owner_id, added))) {
      setPhase(null);
      return finish(item.id);
    }
    if (!res?.ok) {
      // Uploads are removed only when the server said no. After no answer they
      // stay (the save may still land); they are in the listing's folder,
      // which is cleared when the listing is deleted.
      if (res) await undo();
      setPhase(null);
      if (res && "fields" in res && res.fields) return showErrors(res.fields);
      return setFormError(res ? res.error : EDIT_ERROR);
    }
    setPhase(null);
    await finish(item.id);
  }

  async function publish() {
    const checked = await placeBeforeSubmit();
    if (!checked) return;
    const { place, f } = checked;
    const input = formInput(f);
    const list = photos.items;
    const { errors: next } = validateListing(input, list.length);
    // Every photo was prepared when it was picked; one still on its way, or one that couldn't be, stops here.
    if (!next.photos && photosNotReady()) next.photos = photosNotReady()!;
    setFormError("");
    // The field says itself what's wrong with the meeting place.
    if (place === "error") {
      delete next.address;
      return showErrors(next, false);
    }
    if (Object.keys(next).length > 0) return showErrors(next);
    setErrors({});
    if (!WRITES_ENABLED) return finish("preview");
    const ready = list.filter((m) => m.blob);
    const blobs = ready.map((m) => m.blob!);

    setPhase({ step: "saving" });
    pendingId.current ??= crypto.randomUUID();
    const res = await createListing(pendingId.current, input, blobs.length, t.locale).catch(() => ({ ok: false as const, error: LISTING_ERROR }));
    if (!res.ok) {
      setPhase(null);
      if ("fields" in res && res.fields) return showErrors(res.fields);
      return setFormError(res.error);
    }
    pendingId.current = null;
    setAutoWide(res.autoWide === true);
    await upload({ id: res.id, uid: res.uid, blobs, keys: ready.map((m) => m.key), paths: blobs.map(() => null) });
  }

  /** Uploads the photos still missing, then attaches them all. */
  async function upload(d: Draft) {
    setFormError("");
    const storage = createClient().storage.from("item-photos");
    const paths = [...d.paths];
    let overQuota = false;
    for (let i = 0; i < d.blobs.length; i++) {
      if (paths[i]) continue;
      setPhase({ step: "upload", n: i + 1, total: d.blobs.length });
      photos.patch(d.keys[i], { status: "uploading" });
      const path = `${d.uid}/${d.id}/${i + 1}-${crypto.randomUUID().slice(0, 8)}.jpg`;
      const { error } = await storage
        .upload(path, d.blobs[i], { contentType: "image/jpeg", cacheControl: "31536000", upsert: false })
        .catch(() => ({ error: true }));
      photos.patch(d.keys[i], { status: error ? "failed" : "uploaded" });
      if (!error) paths[i] = path;
      // Storage refuses with a row-level security error past 150 files per person (supabase/12).
      else if (typeof error === "object" && /row-level security/i.test(error.message)) overQuota = true;
    }
    const next = { ...d, paths };
    if (paths.every(Boolean)) {
      setPhase({ step: "saving" });
      const res = await finishListing(d.id, paths, t.locale).catch(() => ({ ok: false as const, error: LISTING_ERROR }));
      if (res.ok) {
        setDraft(null);
        setPhase(null);
        return finish(d.id);
      }
      setFormError(res.error);
    }
    setPhase(null);
    if (overQuota) setFormError(PHOTO_LIMIT);
    setDraft(next);
    focusNext.current = "listing-draft";
  }

  function discard() {
    if (!draft || busy) return;
    void once(discardDraft);
  }

  async function discardDraft() {
    if (!draft) return;
    setFormError("");
    setPhase({ step: "saving" });
    const res = await discardListing(draft.id, draft.paths.filter(Boolean), t.locale).catch(() => ({
      ok: false as const,
      error: DISCARD_ERROR,
    }));
    if (!res.ok) return fail(res.error);
    setPhase(null);
    setDraft(null);
    // Everything typed is still in the form; start again from the top (a phone's first step, the photos).
    if (flow.phone) focusField("photos", "photos");
    else focusNext.current = "title";
  }

  // Props tying a control to its error message.
  const invalid = (field: Field) => ({
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? errorId(field) : undefined,
  });

  if (published) {
    return (
      <div className="space-y-4 rounded-lg border border-border bg-secondary p-6 text-secondary-foreground shadow-sm">
        <FocusStatus className="text-lg font-bold">
          {published === "preview" ? t("Preview only: nothing was sent or saved yet.") : edit ? t("Changes saved.") : t("Listing published.")}
        </FocusStatus>
        <div className="flex flex-wrap gap-2">
          {/* A taken-down listing has no public page. */}
          {published !== "preview" && (!edit || statusLocked || status === "available") && (
            <Button asChild variant="outline">
              <Link href={`/item/${published}`}>{t("View your listing")}</Link>
            </Button>
          )}
          {edit && (
            <Button asChild variant="outline">
              <Link href="/lending" data-direction="back">{t("Back to your listings")}</Link>
            </Button>
          )}
        </div>
      </div>
    );
  }

  const missing = draft ? draft.paths.filter((p) => !p).length : 0;
  // Phones' bar: Back past the first step, except in a step opened from the overview (Done) and an edit's overview.
  const showBack = flow.step > 0 && !flow.fromReview && !(edit && flow.step === REVIEW);
  const onReview = flow.step === REVIEW && !flow.fromReview;

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      aria-busy={busy || checking}
      // Phones: no card; a column the height of what is left of the screen (useFullScreenSteps).
      className="space-y-6 rounded-lg border border-border bg-card p-4 shadow-sm sm:p-6 max-md:flex max-md:flex-col max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:p-0 max-md:shadow-none"
    >
      {/* From the second step on, the page's own heading gives way to the step's (components/body-header.tsx docks it in the top bar). */}
      {flow.step > 0 && <span data-body-header-docked="" hidden />}
      {/* Locked while publishing, and while a half-saved listing waits for its photos
          (a retry only sends the photos, so edits made now would be lost). */}
      <fieldset ref={fieldsetRef} disabled={busy || !!draft} className="m-0 min-w-0 space-y-6 border-0 p-0 max-md:flex max-md:flex-1 max-md:flex-col">
        <Step id="title" current={flow.step} question={t("What are you lending?")}>
        <FieldBox label={t("Title")} htmlFor="title" field="title" error={errors.title}>
          <Input id="title" name="title" maxLength={120} defaultValue={edit?.title} placeholder={t("e.g. Socket wrench set")} {...invalid("title")} />
        </FieldBox>
        </Step>

        {/* Two columns from md up; below md (one step at a time) each is its own step. */}
        <div className="grid gap-6 max-md:contents md:grid-cols-2">
          <Step id="category" current={flow.step} question={t("Which category fits best?")}>
          <FieldBox label={t("Category")} htmlFor="category" field="category" error={errors.category}>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category" className="w-full" {...invalid("category")}>
                <SelectValue placeholder={t("Pick one")} />
              </SelectTrigger>
              <SelectContent position="popper">
                {categories.map((c) => (
                  <SelectItem key={c.slug} value={c.slug}>
                    <CategoryIcon slug={c.slug} /> {t(c.name)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs">
              {t("Not allowed for now: {categories}.", {
                categories: t.list(BLOCKED_CATEGORIES.map((c) => t.lower(t(c)))),
              })}
            </p>
          </FieldBox>
          </Step>
          <Step id="condition" current={flow.step} question={t("What shape is it in?")}>
          <FieldBox label={t("Condition")} htmlFor="condition" field="condition" error={errors.condition}>
            <Select value={condition} onValueChange={setCondition}>
              <SelectTrigger id="condition" className="w-full" {...invalid("condition")}>
                <SelectValue placeholder={t("Pick one")} />
              </SelectTrigger>
              <SelectContent position="popper">
                {Object.entries(CONDITION_LABEL).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{t(v)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldBox>
          </Step>
        </div>

        <Step id="photos" current={flow.step} question={t("Add a few photos")}>
        <FieldBox label={t("Photos")} htmlFor="photos" field="photos" error={errors.photos}>
          <PhotoPicker
            id="photos"
            items={photos.items}
            onAdd={(files) => photos.add(files, photos.items.length)}
            onRemove={(key) => photos.remove(key, photos.items)}
            onMakeCover={photos.makeCover}
            onRetry={(key) => photos.retry(key, photos.items)}
            hintId="photos-hint"
            errorId={errors.photos ? errorId("photos") : undefined}
          />
          <p id="photos-hint" className="text-xs">{t("A few clear photos help borrowers say yes. Up to 8.")}</p>
        </FieldBox>
        </Step>

        <Step id="description" current={flow.step} question={t("Anything borrowers should know?")}>
        <FieldBox label={t("Description")} htmlFor="description">
          <Textarea
            id="description"
            name="description"
            rows={4}
            maxLength={2000}
            defaultValue={edit?.description ?? undefined}
            placeholder={t("What's included, anything to know before borrowing.")}
            onChange={(e) => setHasDescription(e.target.value.trim() !== "")}
          />
        </FieldBox>
        </Step>

        <Step id="pricing" current={flow.step} question={t("Free, or a small fee?")}>
        <FieldBox label={t("Free or fee")} field="fee" error={errors.fee}>
          <RadioGroup value={pricing} onValueChange={(v) => setPricing(v as "free" | "fee")} className="flex flex-wrap gap-x-6" aria-label={t("Free or fee")}>
            <label className="flex cursor-pointer items-center gap-2 py-2 font-bold"><RadioGroupItem value="free" /> {t("Free")}</label>
            <label className="flex cursor-pointer items-center gap-2 py-2 font-bold"><RadioGroupItem value="fee" /> {t("Small fee")}</label>
          </RadioGroup>
          {pricing === "fee" && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold" aria-hidden>$</span>
              <Input id="fee_amount" name="fee_amount" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={edit?.fee_amount ?? undefined} placeholder={t("Fee")} aria-label={t("Fee in USD")} className="max-w-32" {...invalid("fee")} />
              <Select value={feePeriod} onValueChange={(v) => setFeePeriod(v as "day" | "week" | "loan")}>
                <SelectTrigger className="w-36" aria-label={t("Fee period")}><SelectValue /></SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="loan">{t("per loan")}</SelectItem>
                  <SelectItem value="day">{t("per day")}</SelectItem>
                  <SelectItem value="week">{t("per week")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <p className="text-xs">
            {t(
              "Lending is free by default. If you'd like a small fee, you can set one. Any fee is agreed and paid directly between you and the borrower, not through this site.",
            )}
          </p>
        </FieldBox>
        </Step>

        {/* Damage price: its own required question. Plain heading inside the box (no <legend> sitting on the border). */}
        <Step id="damage" current={flow.step} question={null}>
        <section
          role="group"
          aria-labelledby="damage-q"
          aria-describedby="damage-help"
          className="space-y-3 rounded-lg border border-border bg-accent p-4 text-accent-foreground"
        >
          <h2 id="damage-q" className="text-lg font-bold leading-snug">
            {t("If this gets damaged or lost, what should the borrower pay?")}
          </h2>
          <Label htmlFor="damage_price">{t("Damage price (USD)")}</Label>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold" aria-hidden>$</span>
            <Input
              id="damage_price"
              name="damage_price"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              required={!damageWaived}
              disabled={damageWaived}
              defaultValue={edit && !edit.damage_waived ? edit.damage_price : undefined}
              placeholder={damageWaived ? t("No charge") : t("e.g. 60")}
              className="max-w-40"
              {...invalid("damage")}
            />
          </div>
          <p className="text-sm font-medium">
            {t("Enter an amount. This is what the borrower agrees to owe you if the item comes back damaged or lost.")}
          </p>
          <label className="flex cursor-pointer items-center gap-3 py-2 text-sm font-bold">
            <Checkbox
              checked={damageWaived}
              onCheckedChange={(v) => setDamageWaived(v === true)}
              className="size-5"
            />
            {t("No charge if damaged")}
          </label>
          <p id="damage-help" className="text-xs">
            {t(
              "Think repair cost or replacement value, whichever is fair. Borrowers see this before they request, so a realistic number helps people say yes. The site doesn't collect this money. You and the borrower settle it directly.",
            )}
          </p>
          {errors.damage && (
            <p id={errorId("damage")} role="alert" className="rounded-lg border border-border bg-background p-2 text-sm font-bold text-destructive">
              {errors.damage}
            </p>
          )}
        </section>
        </Step>

        <Step id="address" current={flow.step} question={t("Where will you hand it over?")}>
        <FieldBox label={t("Meeting address")} htmlFor="address" field="address" error={errors.address}>
          <p id="address-help" className="text-xs">
            {t("Where you'll hand it over: a library, a park entrance or your door. Others only see the rough area until you approve a request.")}
          </p>
          <AddressField
            ref={addressRef}
            id="address"
            initial={edit?.location ?? null}
            active={placeShown}
            nominatim={nominatim}
            itemId={edit?.id}
            onChange={setPlace}
            autoWide={autoWide}
            invalid={!!errors.address}
            describedBy={["address-help", errors.address ? errorId("address") : null].filter(Boolean).join(" ")}
          />
        </FieldBox>
        </Step>

        <Step id="review" current={flow.step} question={t("Check your listing")} className="space-y-6">
        {/* Phones: every answer with its Edit, before the confirmation and Publish. */}
        <div className="space-y-3 md:hidden">
          <p>{edit ? t("Check everything, then save your changes.") : t("Check everything, then publish.")}</p>
          {answers && (
            <Overview
              answers={answers}
              category={category}
              condition={condition}
              area={<AreaPreview cell={areaCell()} active={overviewShown} />}
              onEdit={(at) => {
                editedRow.current = STEPS[at];
                flow.goTo(at, { fromReview: true });
              }}
            />
          )}
        </div>

        {edit && (
          <FieldBox label={t("Visibility")}>
            {statusLocked ? (
              <p className="rounded-lg border border-border bg-muted p-3 text-sm font-bold">{t(STATUS_LOCKED)}</p>
            ) : (
              <RadioGroup
                value={status}
                onValueChange={(v) => setStatus(v as "available" | "hidden")}
                className="flex flex-wrap gap-x-6"
                aria-label={t("Visibility")}
              >
                <label className="flex cursor-pointer items-center gap-2 py-2 font-bold"><RadioGroupItem value="available" /> {t("Listed")}</label>
                <label className="flex cursor-pointer items-center gap-2 py-2 font-bold"><RadioGroupItem value="hidden" /> {t("Taken down")}</label>
              </RadioGroup>
            )}
            {!statusLocked && <p className="text-xs">{t("Taken-down listings are only visible to you. You can relist them any time.")}</p>}
          </FieldBox>
        )}

        <CheckField
          id="safety-ack"
          checked={safetyAck}
          onChange={setSafetyAck}
          error={errors.safety}
          helper={t("The site doesn't inspect or guarantee items. Check it over before it goes out, and again before you use it.")}
        >
          {t(
            "I'm responsible for the safety of this item. I've checked that it's safe to lend and that my description is accurate to the best of my knowledge.",
          )}
        </CheckField>

        {!draft && (
          // Phones: in the pinned bar instead.
          <Button type="submit" size="lg" className="w-full max-md:hidden" aria-busy={checking || undefined}>
            {edit ? (busy || checking ? t("Saving…") : t("Save changes")) : busy || checking ? t("Publishing…") : t("Publish listing")}
          </Button>
        )}
        </Step>
      </fieldset>

      <p role="status" aria-live="polite" className={phase ? "text-sm font-bold" : "sr-only"}>
        {phase?.step === "photos"
          ? t("Preparing photos…")
          : phase?.step === "upload"
            ? t("Uploading photo {n} of {total}…", { n: phase.n, total: phase.total })
            : phase?.step === "saving"
              ? edit
                ? t("Saving…")
                : t("Publishing…")
              : ""}
      </p>
      {formError && <p role="alert" className="text-sm font-bold text-destructive">{t(formError)}</p>}

      {draft && (
        <div
          ref={draftRef}
          id="listing-draft"
          tabIndex={-1}
          role="alert"
          className="space-y-3 rounded-lg border border-border bg-accent p-4 text-accent-foreground outline-none"
        >
          <p className="font-bold">
            {missing > 0
              ? t.plural(
                  missing,
                  "Your listing is saved but not public yet: {count} photo didn't upload.",
                  "Your listing is saved but not public yet: {count} photos didn't upload.",
                )
              : t("Your listing is saved but not public yet.")}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={busy} onClick={() => once(() => upload(draft))}>
              {t("Try again")}
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={discard}>
              {t("Delete this listing")}
            </Button>
          </div>
        </div>
      )}

      {/* Phones: the step's buttons, pinned to the bottom above the safe area and the keyboard; outside
          the sliding steps. A step opened from the overview has Done; the overview has Publish (or Save). */}
      {!draft && (
        <div
          ref={barRef}
          className="sticky bottom-0 z-10 -mx-4 mt-auto flex flex-wrap gap-3 border-t border-border bg-background px-4 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] data-keyboard:pb-3 md:hidden"
        >
          {flow.step !== REVIEW && !flow.fromReview && (
            <p aria-hidden className="w-full text-center text-sm font-medium">
              {t("Step {n} of {total}", { n: flow.step + 1, total: QUESTIONS })}
            </p>
          )}
          {/* Back stays mounted: where it isn't offered (the first step, a step opened from the overview, an
              edit's overview) its column is folded away and it is hidden and inert. With our own step slides
              it unfolds and folds with the step (app/globals.css, Listing step bar). */}
          <div data-step-bar="" data-back={showBack ? "" : undefined} data-slid={flow.slid ? "" : undefined} className="w-full">
            <div data-step-bar-back="" inert={!showBack}>
              <Button type="button" variant="outline" size="lg" className="w-full" disabled={busy} onClick={flow.back}>
                {t("Back")}
              </Button>
            </div>
            <div data-step-bar-main="">
              {onReview ? (
                <Button type="submit" size="lg" className="w-full" disabled={busy} aria-busy={checking || undefined}>
                  {edit ? (busy || checking ? t("Saving…") : t("Save changes")) : busy || checking ? t("Publishing…") : t("Publish listing")}
                </Button>
              ) : (
                <Button type="button" size="lg" className="w-full" disabled={busy} aria-busy={checking || undefined} onClick={() => void next()}>
                  {/* Decorative: the button's own words stay; aria-busy says it's working. */}
                  {checking && <Spinner role="presentation" aria-label={undefined} aria-hidden />}
                  {flow.fromReview ? t("Done") : STEPS[flow.step] === "description" && !hasDescription ? t("Skip") : t("Next")}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

/** Edit, after a save got no answer: whether the listing row already lists these new uploads. */
async function rowHolds(itemId: string, ownerId: string, paths: string[]) {
  try {
    const { data } = await createClient()
      .from("items")
      .select("photos")
      .eq("id", itemId)
      .eq("owner_id", ownerId)
      .maybeSingle<{ photos: string[] | null }>();
    return !!data && paths.every((p) => (data.photos ?? []).includes(p));
  } catch {
    return false;
  }
}

function FieldBox({
  label,
  htmlFor,
  field,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  field?: Field;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="font-bold">{label}</Label>
      {children}
      {error && (
        <p id={field ? errorId(field) : undefined} role="alert" className="text-sm font-bold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Phones, the last step: every answer with an Edit that opens just its step
 * (Done brings it back here). The meeting area shows as others will see it:
 * the public area preview (components/listing/area-preview.tsx) sits in the
 * meeting address row.
 */
function Overview({
  answers,
  category,
  condition,
  area,
  onEdit,
}: {
  answers: Answers;
  category: string;
  condition: string;
  /** The public area preview, under the meeting address. */
  area: React.ReactNode;
  onEdit: (step: number) => void;
}) {
  const t = useT();
  const cat = categories.find((c) => c.slug === category);
  const none = <span className="text-muted-foreground">{t("Not added")}</span>;
  const rows: { step: StepId; label: string; value: React.ReactNode }[] = [
    {
      step: "photos",
      label: t("Photos"),
      value: answers.photos.length ? (
        <span className="flex flex-wrap gap-2">
          {/* The thumbnails say nothing to a screen reader: how many there are. */}
          <span className="sr-only">{t.plural(answers.photos.length, "{count} photo chosen", "{count} photos chosen")}</span>
          {answers.photos.map((src) => (
            // Eager: at the top of the overview, where an edit opens (and the same photos as the picker's).
            <Image key={src} src={src} alt="" width={48} height={48} unoptimized loading="eager" className="size-12 rounded-lg border border-border object-cover" />
          ))}
        </span>
      ) : (
        none
      ),
    },
    { step: "title", label: t("Title"), value: answers.title ? <bdi>{answers.title}</bdi> : none },
    { step: "category", label: t("Category"), value: cat ? t(cat.name) : none },
    { step: "condition", label: t("Condition"), value: condition in CONDITION_LABEL ? t(CONDITION_LABEL[condition as keyof typeof CONDITION_LABEL]) : none },
    { step: "description", label: t("Description"), value: answers.description ? <bdi className="line-clamp-3 whitespace-pre-line">{answers.description}</bdi> : none },
    { step: "pricing", label: t("Free or fee"), value: answers.fee || none },
    { step: "damage", label: t("Damage price"), value: answers.damage || none },
    {
      step: "address",
      label: t("Meeting address"),
      value: answers.address ? (
        <div className="space-y-3">
          <bdi className="block">{answers.address}</bdi>
          {area}
        </div>
      ) : (
        none
      ),
    },
  ];
  return (
    <ul className="divide-y divide-border rounded-lg border border-border">
      {rows.map((r) => (
        <li key={r.step} className="flex items-start justify-between gap-3 p-3">
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-bold">{r.label}</p>
            <div className="text-sm break-words">{r.value}</div>
          </div>
          <Button id={`edit-${r.step}`} type="button" variant="outline" size="sm" aria-label={t("Edit {section}", { section: r.label })} onClick={() => onEdit(STEPS.indexOf(r.step))}>
            {t("Edit")}
          </Button>
        </li>
      ))}
    </ul>
  );
}
