"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AuthSteps, type AuthStep } from "@/components/auth/steps";
import { FormError, TextField } from "@/components/auth/form-bits";
import { fieldValue, useSteppedAuth, type StepCheck } from "@/components/auth/use-stepped-auth";
import { useT } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { signIn } from "@/lib/auth/actions";
import { checkEmail, checkPassword } from "@/lib/auth/rules";
import { safeNextPath } from "@/lib/domain";

// Sign-in, one question per step (docs/copy-en.md 41.2): the email, then the password. The page holds
// one instance in its static shell; `next` and "You're signed out" come from the URL in the browser.
// The password step shows the email typed above it (41.1, the section 17 exception): from the field
// only, never stored, never in the URL or the history state. Before scripts load (or without them) the
// form posts to the Server Action with every step showing (steps.tsx), never a GET.

const check: StepCheck = (step, form) => {
  const err = step === 0 ? checkEmail(fieldValue(form, "email")) : checkPassword(fieldValue(form, "password"));
  return err ? { [step === 0 ? "email" : "password"]: err } : {};
};

export function LoginForm() {
  const t = useT();
  const [email, setEmail] = useState("");
  const { state, action, flow, errors, formError, pending, onSubmit } = useSteppedAuth({
    run: signIn,
    count: 2,
    fieldStep: {},
    fallback: localePath("/profile", t.locale),
    check,
  });
  const shown = email.trim();

  const steps: AuthStep[] = [
    {
      id: "email",
      question: t("What's your email?"),
      content: ({ countId }) => (
        <TextField
          name="email"
          label={t("Email")}
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          describedBy={countId}
          error={errors.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      ),
    },
    {
      id: "password",
      question: t("Enter your password"),
      identity: true,
      content: ({ countId }) => (
        <>
          {/* For password managers, which look before the password for the account name: the email again, unnamed (not sent twice). */}
          <input type="email" autoComplete="username" value={shown} onChange={() => {}} tabIndex={-1} aria-hidden className="sr-only" />
          <TextField
            name="password"
            label={t("Password")}
            type="password"
            autoComplete="current-password"
            describedBy={countId}
            error={errors.password}
            required
          />
          <p className="text-sm font-bold">
            <Link href="/forgot-password" className="inline-flex items-center underline underline-offset-4">
              {t("Forgot your password?")}
            </Link>
          </p>
        </>
      ),
    },
  ];

  return (
    // action: before hydration (or without scripts) the browser posts to the Server Action, never a GET with the
    // fields in the URL. With scripts, onSubmit moves between steps and sends through submitWith (js=1).
    <form action={action} onSubmit={onSubmit} noValidate className="space-y-5">
      <input type="hidden" name="locale" value={t.locale} />
      <Suspense fallback={null}>
        <NextInput />
      </Suspense>
      <AuthSteps
        flow={flow}
        steps={steps}
        submitLabel={t("Sign in")}
        pendingLabel={t("Signing in…")}
        pending={pending}
        identity={shown ? { line: t.rich("Signing in as {email}", { email: <bdi dir="auto">{shown}</bdi> }), changeLabel: t("Change email") } : undefined}
        formError={
          formError ? (
            <div className="space-y-2">
              <FormError message={formError} />
              {state.fields?.unverified && (
                <p className="text-sm">
                  <Link href="/check-email" className="inline-flex items-center font-bold underline underline-offset-4">
                    {t("Resend verification email")}
                  </Link>
                </p>
              )}
            </div>
          ) : undefined
        }
        footer={
          <p className="text-sm font-bold">
            <Link href="/signup" className="inline-flex items-center underline underline-offset-4">
              {t("New here? Create an account")}
            </Link>
          </p>
        }
      />
    </form>
  );
}

/** Where to go after signing in, from ?next= (same-site only; signIn checks it again). */
function NextInput() {
  const t = useT();
  const next = safeNextPath(useSearchParams().get("next"), localePath("/profile", t.locale));
  return <input type="hidden" name="next" value={next} />;
}

/** After signing out (?signed_out=1), above the form. */
export function SignedOutNote() {
  const t = useT();
  if (!useSearchParams().get("signed_out")) return null;
  return (
    <p role="status" className="rounded-lg bg-secondary p-3 font-bold text-secondary-foreground">
      {t("You're signed out. See you next time.")}
    </p>
  );
}
