"use client";

import { LastSeen } from "@/components/last-seen/core";
import { LendingView, copyListings, type LendingCopy } from "@/components/last-seen/lending-view";

/** Lending's last-seen copy (beside its Suspense boundary, inside the scope). */
export function LendingLastSeen() {
  return (
    <LastSeen<LendingCopy>
      page="lending"
      render={(c, t) => (
        <div className="space-y-10">
          <LendingView t={t} loans={c.loans} listings={copyListings(c)} ids="seen-lending" copy />
        </div>
      )}
    />
  );
}
