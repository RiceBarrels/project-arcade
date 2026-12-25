import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/lib/site";
import { getT, getTFor } from "@/i18n/server";
import type { ItemStatus } from "@/lib/domain";

/** `locale`: only where the page's locale can't be read (a Server Action: catalogue/map-cards.tsx). */
export async function StatusBadge({ status, inLine, className, locale }: { status: ItemStatus; inLine: number; className?: string; locale?: Locale }) {
  const t = locale ? getTFor(locale) : await getT();
  if (status === "available" && inLine === 0) {
    return <Badge className={className}>{t("Ready to borrow")}</Badge>;
  }
  if (status === "available") {
    return <Badge className={className} variant="secondary">{t("Offered to next · {count} in line", { count: inLine })}</Badge>;
  }
  return (
    <Badge className={className} variant="secondary">
      {inLine > 0 ? t("On loan · {count} in line", { count: inLine }) : t("On loan")}
    </Badge>
  );
}
