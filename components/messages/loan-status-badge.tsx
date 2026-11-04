import { Badge } from "@/components/ui/badge";
import { getT } from "@/i18n/server";
import type { LoanStatus } from "@/lib/domain";
import { LOAN_OPEN, LOAN_STATUS_LABEL } from "./types";

export async function LoanStatusBadge({ status, className }: { status: LoanStatus; className?: string }) {
  const t = await getT();
  return (
    <Badge variant={LOAN_OPEN.includes(status) ? "default" : "secondary"} className={className}>
      {t(LOAN_STATUS_LABEL[status])}
    </Badge>
  );
}
