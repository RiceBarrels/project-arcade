"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { MAX_PHOTOS } from "@/components/listing/shared";
import type { MediaItem } from "@/components/listing/photo-queue";
import { useT } from "@/i18n/client";

// The listing form's photos (the list itself: components/listing/photo-queue.ts).
// A square preview of each, in the listing's order: the first is the cover,
// any other can be made the cover, each can be removed. While a photo is
// being re-saved in the browser or uploaded it says so; one that couldn't be
// prepared offers Try again. The previews are always the prepared copies
// (never the picked files). Picking adds to the photos already there.
// The browser's own file input words its button in the browser's language
// ("Choose Files"), not the page's, so the real <input type="file"> stays
// in the page (keyboard focus) but visually hidden behind a button-styled
// label in the page language. It has no name: the form never sends the
// picked files, only the prepared copies. Files dropped on the control are
// added the same way. Copy: docs/copy-en.md sections 23 and 38.3.

export function PhotoPicker({
  id,
  items,
  onAdd,
  onRemove,
  onMakeCover,
  onRetry,
  hintId,
  errorId: formErrorId,
}: {
  id: string;
  items: MediaItem[];
  /** Adds picked files after the others; returns why it couldn't (an English source string), or null. */
  onAdd: (files: File[]) => string | null;
  onRemove: (key: string) => void;
  onMakeCover: (key: string) => void;
  onRetry: (key: string) => void;
  hintId?: string;
  /** The form's own error for this field (at least one photo is required). */
  errorId?: string;
}) {
  const t = useT();
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const statusId = `${id}-status`;
  // Its own pick-time error; "photos-error" is the form's (FieldBox).
  const errorId = `${id}-pick-error`;
  const count = items.length;
  const full = count >= MAX_PHOTOS;
  const preparing = items.some((m) => m.status === "preparing");
  // Said in the status line after a change (a new cover), until the next one.
  const [said, setSaid] = useState("");
  // Where focus goes once the grid has re-rendered: a photo's Remove (by key), or the picker.
  const focusAfter = useRef<string | null>(null);
  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    const el = target === "picker" ? document.getElementById(id) : document.querySelector<HTMLElement>(`[data-remove="${CSS.escape(target)}"]`);
    el?.focus();
  });

  function take(files: File[]) {
    if (files.length === 0) return;
    const problem = onAdd(files);
    setError(problem ? t(problem) : null);
    setSaid("");
  }

  /** Removed: focus moves to the next photo's Remove, or to the picker when it was the last. */
  function remove(i: number) {
    focusAfter.current = items[i + 1]?.key ?? "picker";
    setSaid("");
    onRemove(items[i].key);
  }

  /** Made the cover: focus stays with that photo (now first), and the status line says so. */
  function cover(i: number) {
    focusAfter.current = items[i].key;
    setSaid(t("Photo {n} is now the cover", { n: i + 1 }));
    onMakeCover(items[i].key);
  }

  return (
    <div
      className={`space-y-3 rounded-lg ${dragging ? "outline outline-offset-4 outline-ring outline-dashed" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!full) take([...e.dataTransfer.files]);
      }}
    >
      {count > 0 && (
        // Two columns on the narrowest phones: a cell holds Remove above and Make cover below (44px each).
        <ul className="grid grid-cols-2 gap-2 min-[360px]:grid-cols-3 sm:grid-cols-4">
          {items.map((m, i) => (
            <li key={m.key} className="relative aspect-square overflow-hidden rounded-lg bg-muted">
              {m.url && <Image src={m.url} alt="" fill unoptimized sizes="25vw" className="object-cover" />}
              {/* Where the others have Make cover, so it never shares a row with Remove. */}
              {i === 0 && <Badge className="absolute start-1.5 bottom-1.5 max-w-[calc(100%-0.75rem)] truncate">{t("Cover")}</Badge>}
              {(m.status === "preparing" || m.status === "uploading") && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-background/80 p-1 text-center text-xs font-bold">
                  {/* Decorative: the words next to it say what is going on. */}
                  <Spinner role="presentation" aria-label={undefined} aria-hidden />
                  {m.status === "preparing" ? t("Preparing…") : t("Uploading…")}
                </div>
              )}
              {m.status === "error" && (
                <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-background/90 p-1 text-center text-xs font-bold text-destructive">
                  {t("Couldn't prepare this photo.")}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      // This button goes while the photo is prepared again: focus moves to its Remove (which stays).
                      focusAfter.current = m.key;
                      onRetry(m.key);
                    }}
                  >
                    {t("Try again")}
                  </Button>
                </div>
              )}
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t("Remove photo {n}", { n: i + 1 })}
                data-remove={m.key}
                onClick={() => remove(i)}
                className="absolute end-1 top-1 size-11"
              >
                <X aria-hidden />
              </Button>
              {i > 0 && m.status !== "error" && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-label={t("Make cover, photo {n}", { n: i + 1 })}
                  onClick={() => cover(i)}
                  className="absolute inset-x-1 bottom-1 h-auto min-h-11 whitespace-normal px-2 py-1 text-xs leading-tight"
                >
                  {t("Make cover")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {/* The input lies over the button it stands for (invisible, clicks pass to the label): focus scrolls
            what it puts in view, so the whole button comes clear of a sticky bar (the listing step bar), not a
            1px box at its top (4号's review, 2026-11-06). */}
        <span className="relative inline-flex">
          <input
            id={id}
            type="file"
            accept="image/*"
            multiple
            disabled={full}
            aria-label={count === 0 ? t("Choose photos for your listing") : t("Add more photos")}
            aria-describedby={[statusId, error ? errorId : null, formErrorId, hintId].filter(Boolean).join(" ")}
            aria-invalid={error || formErrorId ? true : undefined}
            aria-required
            onChange={(e) => {
              take([...(e.currentTarget.files ?? [])]);
              // Picking the same files again still adds them.
              e.currentTarget.value = "";
            }}
            className="peer pointer-events-none absolute inset-0 size-full opacity-0"
          />
          {/* A second label for the same input: clicking it opens the picker. Hidden
              from screen readers, which get the input's own name (it contains this
              visible text, WCAG 2.5.3) and the status. Drawn as the outline Button;
              the ring shows while the hidden input has keyboard focus. */}
          {!full && (
            <Button asChild variant="outline" className="cursor-pointer peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
              <label htmlFor={id} aria-hidden>
                <ImagePlus aria-hidden />
                {count === 0 ? t("Choose photos") : t("Add more photos")}
              </label>
            </Button>
          )}
        </span>
        {/* Polite: preparing, a new cover, or how many there are. */}
        <p id={statusId} aria-live="polite" className="text-sm font-medium">
          {preparing
            ? t("Preparing photos…")
            : said || (count === 0 ? t("No photos chosen yet") : t.plural(count, "{count} photo chosen", "{count} photos chosen"))}
        </p>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm font-bold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
