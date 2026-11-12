"use client";

import { LastSeen } from "@/components/last-seen/core";
import { MeView, type MeCopy } from "@/components/last-seen/me-view";

/** The Me page's last-seen copy (beside its Suspense boundary, inside the scope). */
export function MeLastSeen() {
  return (
    <LastSeen<MeCopy>
      page="me"
      render={(me, t) => (
        <div className="space-y-10">
          <MeView t={t} me={me} copy />
        </div>
      )}
    />
  );
}
