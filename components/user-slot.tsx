import { AccountMenu } from "@/components/header/account-menu";
import { headerChip } from "@/components/header/styles";
import { CacheOwner } from "@/components/last-seen/core";
import { Link } from "@/i18n/link";
import { getT } from "@/i18n/server";
import { getCurrentUserOrUnknown } from "@/lib/data/session";

// Reads the session: render inside <Suspense> (see SiteHeader). It sits in the root layout, which no
// error page covers, so a failed profile read leaves the slot empty: not the error page for the whole
// site, and not "Sign in", which would be wrong for a signed-in member. The same while Auth can't be
// reached (getCurrentUserOrUnknown: undefined), when nobody can tell whether a member is signed in.
// CacheOwner tells this device's last-seen copies who is signed in (null: nobody, so they're cleared);
// it isn't rendered after a failed read, so an outage leaves them alone. The slot is in the DOM at
// every width (the header is only hidden on phones), so it runs on every full load.
export async function UserSlot() {
  const [user, t] = await Promise.all([getCurrentUserOrUnknown(), getT()]);
  if (user === undefined) return null;
  if (!user) {
    return (
      <>
        <CacheOwner uid={null} />
        <Link href="/login" className={headerChip}>
          {t("Sign in")}
        </Link>
        <Link href="/signup" className={headerChip}>
          {t("Sign up")}
        </Link>
      </>
    );
  }
  return (
    <>
      <CacheOwner uid={user.id} />
      <AccountMenu name={user.display_name} />
    </>
  );
}

export function UserSlotFallback() {
  return <span className={`${headerChip} w-24 animate-pulse`} aria-hidden />;
}
