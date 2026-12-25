import type { ReactNode } from "react";
import { Clock, Flag, ListOrdered, MapPin, UserRound } from "lucide-react";
import { BodyHeader, BodyHeaderTitle } from "@/components/body-header";
import { CategoryIcon } from "@/components/category-icon";
import { ItemPhoto } from "@/components/item-photo";
import { StaticBodyHeader } from "@/components/last-seen/static-header";
import { PlaceDataCredit } from "@/components/place-data-credit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Translator } from "@/i18n/core";
import { CONDITION_LABEL, damageLabel, feeLabel, getCategory, isPhotoPath, type Condition, type ItemWithQueue } from "@/lib/domain";

/*
 * The item page's body (app/[locale]/item/[id]/page.tsx), shared by the page and its last-seen copy
 * (docs/next-batch-plan.md, part C). It takes `t` and never calls getT, so its keys reach the client
 * dictionary. The parts that depend on who is looking, or on the time, come in as slots from the
 * page; the copy fills them with placeholders of the same size.
 */

/**
 * What the device keeps of an item page: only what any visitor sees, and only for items anyone can
 * see. No ids (the key is a hash of the item's id; the first photo's public path has the lender's and
 * the item's, as in the page's HTML), no lender, no line length or position, no return time, no
 * coordinates. `badge` is the status as the badge shows it, without the count.
 */
export type ItemCopy = {
  title: string;
  badge: "ready" | "offered" | "on_loan";
  category: string;
  condition: Condition;
  photo: string | null;
  is_free: boolean;
  fee_amount: number | null;
  fee_period: "day" | "week" | "loan" | null;
  damage_price: number;
  damage_waived: boolean;
  currency: string;
  description: string | null;
  /** The public area label and whether the circle is the wide one; null: no meeting area yet. */
  area: { text: string; wide: boolean } | null;
};

/** The allow-list (the page saves it only while the item is visible to anyone). */
export function itemCopy(item: ItemWithQueue): ItemCopy {
  return {
    title: item.title,
    badge: item.status === "on_loan" ? "on_loan" : item.queue_length > 0 ? "offered" : "ready",
    category: item.category,
    condition: item.condition,
    photo: item.photos.find(isPhotoPath) ?? null,
    is_free: item.is_free,
    fee_amount: item.fee_amount,
    fee_period: item.fee_period,
    damage_price: item.damage_price,
    damage_waived: item.damage_waived,
    currency: item.currency,
    description: item.description,
    area: item.approx ? { text: item.city, wide: item.approx.step === 0.05 } : null,
  };
}

// The info blocks under the description: flat rows, an icon then the text (no card around them).
const INFO_ROW = "flex items-start gap-3";
const INFO_ICON = "mt-0.5 size-5 shrink-0";

export type ItemSlots = {
  /** The status badge (the page's has the line count). */
  badge: ReactNode;
  /** "Expected back …" while on loan (streams in on the page). */
  returnNote: ReactNode;
  /** The queue row's text: the line, then the viewer's place. */
  queueText: ReactNode;
  lender: ReactNode;
  reportListing: ReactNode;
  /** The request box in the aside. */
  request: ReactNode;
  /**
   * In place of the area's size line: the page's, which shows a signed-in member the exact spot instead
   * (supabase/31); without it (the copy) the size line.
   */
  areaDetail?: ReactNode;
};

/** The public area's size line (a visitor who isn't signed in; the copy). */
export const areaSize = (t: Translator, wide: boolean) => (wide ? t("Within about 7 km") : t("Within about 1.5 km"));

export function ItemView({ t, item, slots, ids, copy = false }: { t: Translator; item: ItemCopy; slots: ItemSlots; ids: string; copy?: boolean }) {
  const category = getCategory(item.category);
  const Header = copy ? StaticBodyHeader : BodyHeader;
  const priceBox = (
    <div className="rounded-lg bg-accent p-4 text-accent-foreground sm:p-5">
      <p className="text-sm font-bold">{t("Damage price")}</p>
      <p className="text-4xl font-bold sm:text-5xl">{damageLabel(item, t)}</p>
      <p className="mt-2 text-sm font-medium">
        {item.damage_waived
          ? t("The lender has set no charge if this comes back damaged or lost.")
          : t("What you'd owe the lender if this comes back damaged or lost. Settled directly between you two.")}{" "}
        {t("The site doesn't collect or hold any money.")}
      </p>
      <p className="mt-4 font-bold">
        {item.is_free ? t("Free to borrow") : t("Fee: {fee} (paid directly to the lender)", { fee: feeLabel(item, t) })}
      </p>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-8">
      <div className="space-y-5">
        <Header className="gap-y-3">
          <div className="flex flex-wrap gap-2">
            {slots.badge}
            {category && (
              <Badge variant="outline">
                <CategoryIcon slug={category.slug} /> {t(category.name)}
              </Badge>
            )}
            <Badge variant="outline">{t(CONDITION_LABEL[item.condition])}</Badge>
          </div>
          <BodyHeaderTitle dir="auto" className="text-3xl sm:text-4xl ltr:text-left rtl:text-right">
            {item.title}
          </BodyHeaderTitle>
        </Header>
        <ItemPhoto
          item={{ photos: item.photo ? [item.photo] : [], category: item.category }}
          preload={!copy}
          sizes="(min-width: 1024px) 640px, 100vw"
          className="aspect-video rounded-lg sm:aspect-[4/3]"
          artClassName="p-4 sm:p-8"
        />
        {/* On phones the price sits right under the photo, above the description. */}
        <div className="lg:hidden">{priceBox}</div>
        {item.description && (
          <p dir="auto" className="whitespace-pre-line text-lg ltr:text-left rtl:text-right">
            {item.description}
          </p>
        )}
        {/* The public area only (docs/copy-en.md 37.3); the exact address comes with approval. */}
        {item.area ? (
          <section aria-labelledby={`${ids}-meeting-area-title`} className={INFO_ROW}>
            <MapPin aria-hidden className={INFO_ICON} />
            <div className="min-w-0 flex-1 space-y-1">
              <h2 id={`${ids}-meeting-area-title`} className="font-bold break-words">
                {t.rich("Meeting area: {area}", { area: <bdi>{item.area.text}</bdi> })}
              </h2>
              {slots.areaDetail ?? <p className="text-sm">{areaSize(t, item.area.wide)}</p>}
              <p className="text-sm">{t("The lender shares the exact address after approving your request.")}</p>
              <PlaceDataCredit className="pt-1" />
            </div>
          </section>
        ) : (
          <p className={`${INFO_ROW} font-medium`}>
            <MapPin aria-hidden className={INFO_ICON} />
            {t("Meeting area not set yet")}
          </p>
        )}

        {item.badge === "on_loan" && slots.returnNote}

        <section aria-labelledby={`${ids}-queue-title`} className={INFO_ROW}>
          <ListOrdered aria-hidden className={INFO_ICON} />
          <div className="min-w-0 flex-1 space-y-1">
            <h2 id={`${ids}-queue-title`} className="font-bold">{t.ctx("item page heading", "Queue")}</h2>
            <p className="text-sm">{slots.queueText}</p>
            <p className="text-xs">{t("When it's your turn you have 48 hours to respond before it passes to the next person.")}</p>
          </div>
        </section>

        {slots.lender}
        <div className="flex items-center gap-3 text-sm">
          <span>{t("Something wrong with this listing?")}</span>
          {slots.reportListing}
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-[calc(var(--site-header-h)+1rem)] lg:self-start lg:transition-[top] motion-reduce:transition-none">
        <div className="hidden lg:block">{priceBox}</div>
        {slots.request}
      </aside>
    </div>
  );
}

/** The lender row (the page's, with the name, stats and Report). */
export function LenderRow({ children }: { children: ReactNode }) {
  return (
    <section className={INFO_ROW}>
      <UserRound aria-hidden className={INFO_ICON} />
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3">{children}</div>
    </section>
  );
}

/** The "Expected back" row (the page's ReturnTimeNote), for the copy's same-size placeholder too. */
export function ReturnRow({ children, hidden = false }: { children: ReactNode; hidden?: boolean }) {
  return (
    <p className={`${INFO_ROW} font-bold ${hidden ? "invisible" : ""}`} aria-hidden={hidden || undefined}>
      <Clock aria-hidden className={INFO_ICON} />
      <span>{children}</span>
    </p>
  );
}

/** The copy's slots: the count-free badge, and placeholders where the page shows the viewer's or the time's parts. */
export function itemCopySlots(t: Translator, item: ItemCopy): ItemSlots {
  const report = (
    <Button variant="outline" size="sm" disabled>
      <Flag aria-hidden /> {t("Report")}
    </Button>
  );
  return {
    badge:
      item.badge === "on_loan" ? (
        <Badge variant="secondary">{t("On loan")}</Badge>
      ) : item.badge === "ready" ? (
        <Badge>{t("Ready to borrow")}</Badge>
      ) : (
        // Its words need the line's length, which isn't kept: the badge keeps its place, empty.
        <Badge variant="secondary" className="invisible w-24" />
      ),
    returnNote: <ReturnRow hidden>&nbsp;</ReturnRow>,
    queueText: <span className="invisible">{t("Nobody in line. Request it and you're first.")}</span>,
    lender: (
      <LenderRow>
        <div className="space-y-1">
          <p className="text-xs font-bold">{t("Lender")}</p>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        {report}
      </LenderRow>
    ),
    reportListing: report,
    request: <div className="h-40 rounded-lg bg-muted" aria-hidden />,
  };
}
