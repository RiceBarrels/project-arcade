// Browser-side photo preparation for listings. Every photo is decoded and
// redrawn onto a canvas, then saved as a new JPEG: the new file carries no
// EXIF block at all (so no GPS position, camera serial or time), and the
// photo's own orientation is applied while drawing. Large photos are scaled
// down until the new file is at most 2 MB (the bucket itself allows 5 MB,
// supabase/03-storage.sql).

import { msg } from "@/i18n/msg";

/** Bigger originals are refused before decoding (phones go up to about 20 MB). */
export const PHOTO_INPUT_MAX = 25 * 1024 * 1024;
const OUTPUT_MAX = 2 * 1024 * 1024;
const LONG_EDGE = 2048;

export const PHOTO_ERRORS = {
  type: msg("Please choose image files only."),
  size: msg("Each photo can be up to 25 MB. Please choose a smaller one."),
  read: msg("We couldn't read one of your photos. Please try a JPEG, PNG or WebP photo."),
};

/** The pick-time check: an English source string, or null when the file is fine. */
export function photoProblem(file: File) {
  if (!file.type.startsWith("image/")) return PHOTO_ERRORS.type;
  if (file.size > PHOTO_INPUT_MAX) return PHOTO_ERRORS.size;
  return null;
}

const toBlob = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));

/** A re-encoded JPEG without metadata, or throws one of PHOTO_ERRORS. */
export async function preparePhoto(file: File): Promise<Blob> {
  const problem = photoProblem(file);
  if (problem) throw new Error(problem);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(PHOTO_ERRORS.read);
  }
  try {
    for (const edge of [LONG_EDGE, 1600, 1200, 1024]) {
      const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error(PHOTO_ERRORS.read);
      // JPEG has no transparency: a see-through PNG goes on white, not black.
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await toBlob(canvas, 0.85);
      if (!blob) throw new Error(PHOTO_ERRORS.read);
      if (blob.size <= OUTPUT_MAX) return blob;
    }
    // Not reachable for real photos (1024 px is well under 2 MB); don't blame the original's size.
    throw new Error(PHOTO_ERRORS.read);
  } finally {
    bitmap.close();
  }
}
