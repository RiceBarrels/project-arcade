"use client";

import { useT } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { signOut } from "@/lib/auth/actions";
import { clearSeen } from "@/lib/last-seen";
import { createClient } from "@/lib/supabase/client";

/**
 * Sign out; its children are the submit button. With JavaScript the browser
 * ends the session, then the sign-in page is loaded afresh (a full page
 * load, not a client navigation): Next keeps recently visited pages alive
 * but hidden, chats and drafts included, until the page is left, so nothing
 * of the last member stays behind on a shared device (plan D27). The session
 * ends in this browser even when the server can't be reached. Without
 * JavaScript the form posts to the server action, as before.
 */
export function SignOutForm({ children, ...props }: Omit<React.ComponentProps<"form">, "action" | "onSubmit">) {
  const t = useT();
  return (
    <form
      {...props}
      action={signOut}
      onSubmit={(e) => {
        // Also keeps React from running the action.
        e.preventDefault();
        // This device's last-seen copies go with the session (without scripts, CacheOwner clears them on the next page).
        clearSeen();
        const to = localePath("/login?signed_out=1", t.locale);
        void createClient()
          .auth.signOut()
          .catch(() => {})
          .finally(() => window.location.replace(to));
      }}
    >
      <input type="hidden" name="locale" value={t.locale} />
      {children}
    </form>
  );
}
