import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm, SignedOutNote } from "@/components/auth/login-form";
import { alternates, getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sign in"), alternates: await alternates("/login") };
}

// One form, in the static shell: it never swaps for a second instance, so what was typed and the step
// stay put. ?next= and ?signed_out= are read in the browser (login-form.tsx); signIn checks next again.
export default async function LoginPage() {
  const t = await getT();
  return (
    <AuthShell title={t("Welcome back")} intro={t("Sign in to see your queue and requests.")}>
      <Suspense fallback={null}>
        <SignedOutNote />
      </Suspense>
      <LoginForm />
    </AuthShell>
  );
}
