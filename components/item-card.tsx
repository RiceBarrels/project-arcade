import { MapPin } from "lucide-react";
import { CardLink } from "@/components/catalogue/card-link";
import { DistanceBadge } from "@/components/catalogue/distance-badge";
import { ItemPhoto } from "@/components/item-photo";
import { StatusBadge } from "@/components/status-badge";
import type { Locale } from "@/lib/site";
import { getT, getTFor } from "@/i18n/server";
import { CONDITION_LABEL, damageLabel, feeLabel, type ItemWithQueue } from "@/lib/domain";

// Item tile: the photo (or art) block, then the title and terms on the page
// itself (flat: no card surface around it, owner 2026-11-05). The whole tile
// presses in on touch (press-surface, globals.css).
// Narrow enough for a two-column phone grid (about 140px at 320px wide):
// lines truncate and the price row wraps instead of overflowing.
// `preload`: this card's photo is the one in view on load (leadPhotoIndex, item-photo.tsx).
// `sizes`: the card's real width at each breakpoint, so the photo request fits it.
// Its link (CardLink) doesn't prefetch on sight where the cards are ordered by the visitor's position.
// The default is the catalogue grid (home results, public profile: grid-cols-2 gap-3,
// md:grid-cols-3 md:gap-5, lg:grid-cols-4, inside the max-w-6xl px-4 main); a
// caller with another layout (the home shelf) passes its own. In rem, like the
// breakpoints, gaps and max width they mirror, so a larger default font size
// (which widens the cards) still gets a sharp enough image.
export const GRID_CARD_SIZES =
  "(min-width: 72rem) 16.5625rem, (min-width: 64rem) calc(25vw - 1.4375rem), (min-width: 48rem) calc((100vw - 4.5rem) / 3), calc(50vw - 1.375rem)";

export async function ItemCard({
  item,
  preload,
  sizes = GRID_CARD_SIZES,
  locale,
}: {
  item: ItemWithQueue;
  preload?: boolean;
  sizes?: string;
  /** Only where the page's locale can't be read (a Server Action: catalogue/map-cards.tsx). */
  locale?: Locale;
}) {
  const t = locale ? getTFor(locale) : await getT();
  return (
    <CardLink
      href={`/item/${item.id}`}
      className="group press-surface block w-full min-w-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <ItemPhoto item={item} preload={preload} className="h-full" artClassName="p-3 pt-9 sm:p-4 sm:pt-10" sizes={sizes} />
        {/* Long translations wrap onto a second line instead of being cut off on a narrow card. */}
        <StatusBadge
          className="absolute top-2 start-2 h-auto min-h-7 max-w-[calc(100%-1rem)] text-start leading-tight whitespace-normal"
          status={item.status}
          inLine={item.queue_length}
          locale={locale}
        />
        {/* How far its area is, where the cards are ordered by distance: the home list sorted by Nearest, Near you (catalogue/distance-badge.tsx). */}
        <DistanceBadge
          className="absolute bottom-2 start-2 h-auto min-h-7 max-w-[calc(100%-1rem)] text-start leading-tight whitespace-normal"
          approx={item.approx && { lat: item.approx.lat, lng: item.approx.lng, step: item.approx.step }}
        />
      </div>
      <div className="space-y-1 px-0.5 pt-2 pb-1">
        <h3 dir="auto" className="line-clamp-2 text-sm font-semibold sm:line-clamp-1 sm:text-base ltr:text-left rtl:text-right">
          {item.title}
        </h3>
        <p className="flex min-w-0 items-center gap-1 text-xs font-medium text-muted-foreground sm:text-sm">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">
            {/* The public area; older free text is never shown as a meeting area (approx null). */}
            {item.approx ? <bdi>{item.city}</bdi> : t("Meeting area not set yet")} · {t(CONDITION_LABEL[item.condition])}
          </span>
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-2 pt-1 text-xs font-medium sm:text-sm">
          <span>{feeLabel(item, t)}</span>
          <span>{t("Damage: {damage}", { damage: damageLabel(item, t) })}</span>
        </div>
      </div>
    </CardLink>
  );
}
