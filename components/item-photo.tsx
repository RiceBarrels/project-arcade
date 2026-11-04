import Image from "next/image";
import { CategoryArtwork } from "@/components/illustrations";
import { isPhotoPath, photoPublicUrl, type Item } from "@/lib/domain";

/** The listing's first photo URL, or null while it has none. Paths that break the storage rule are skipped, never turned into a URL. */
function photoSrc(item: Pick<Item, "photos">) {
  return photoPublicUrl(item.photos.find(isPhotoPath) ?? "");
}

// Cards in view on load at every width: the first row of the two-column phone
// grid (home results), and the first two cards of a shelf (home; the second is in view
// from 320px wide). Wider screens show more, but these two are always there.
const CARDS_IN_VIEW = 2;

/**
 * Which card in a list gets its photo preloaded (its likely Largest Contentful
 * Paint): the first one with a photo among the cards in view on load, so a page
 * preloads one image at most and the same one at every width. -1 when none of
 * them has a photo (the category illustration is inline SVG, nothing to load).
 */
export function leadPhotoIndex(items: Pick<Item, "photos">[]) {
  return items.slice(0, CARDS_IN_VIEW).findIndex((item) => photoSrc(item) !== null);
}

// First listing photo, or the category illustration while a listing has none.
// The photo is described by the title shown next to it, so alt stays empty.
// `preload` (next/image): only for the one photo that is in view on load.
export function ItemPhoto({
  item,
  className,
  artClassName,
  sizes,
  preload,
}: {
  item: Pick<Item, "photos" | "category">;
  className?: string;
  artClassName?: string;
  sizes: string;
  preload?: boolean;
}) {
  const src = photoSrc(item);
  if (!src) return <CategoryArtwork slug={item.category} className={`${className ?? ""} ${artClassName ?? ""}`} />;
  return (
    <div className={`relative overflow-hidden bg-muted ${className ?? ""}`}>
      <Image src={src} alt="" fill sizes={sizes} preload={preload} className="object-cover" />
    </div>
  );
}
