"use client";

import { useState } from "react";
import { AuthSteps, type AuthStep } from "@/components/auth/steps";
import { CheckField } from "@/components/check-field";
import { FormError, TextField } from "@/components/auth/form-bits";
import { fieldValue, useSteppedAuth, type StepCheck } from "@/components/auth/use-stepped-auth";
import { useT } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { signUp } from "@/lib/auth/actions";
import { checkAdult, checkCity, checkDisplayName, checkEmail, checkNewPassword, checkTerms } from "@/lib/auth/rules";

// Sign-up, one question per step in the owner's order (docs/copy-en.md 41.3): email, password, display
// name, city (optional), then 18+ and the terms. The password step shows the email typed above it (41.1,
// the section 17 exception: from the field only, never stored). The checkboxes are Radix buttons, so
// their state is mirrored into hidden inputs for the Server Action. signUp's field errors send the form
// back to the earliest step that has one.

const FIELD_STEP: Record<string, number> = { email: 0, password: 1, display_name: 2, city: 3, adult: 4, terms: 4 };

const check: StepCheck = (step, form) => {
  const v = (name: string) => fieldValue(form, name);
  const errs: Record<string, string | undefined> =
    step === 0
      ? { email: checkEmail(v("email")) }
      : step === 1
        ? { password: checkNewPassword(v("password")) }
        : step === 2
          ? { display_name: checkDisplayName(v("display_name")) }
          : step === 3
            ? { city: checkCity(v("city")) }
            : { adult: checkAdult(v("adult") === "on"), terms: checkTerms(v("terms") === "on") };
  return Object.fromEntries(Object.entries(errs).filter((e): e is [string, string] => !!e[1]));
};

export function SignupForm() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const { action, flow, errors, formError, pending, onSubmit } = useSteppedAuth({
    run: signUp,
    count: 5,
    fieldStep: FIELD_STEP,
    fallback: localePath("/check-email", t.locale),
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
      question: t("Choose a password"),
      identity: true,
      content: ({ countId }) => (
        <>
          {/* For password managers, which look before the password for the account name: the email again, unnamed (not sent twice). */}
          <input type="email" autoComplete="username" value={shown} onChange={() => {}} tabIndex={-1} aria-hidden className="sr-only" />
          <TextField
            name="password"
            label={t("Password")}
            type="password"
            autoComplete="new-password"
            hint={t("At least 8 characters.")}
            minLength={8}
            describedBy={countId}
            error={errors.password}
            required
          />
        </>
      ),
    },
    {
      id: "name",
      question: t("What should we call you?"),
      content: ({ countId }) => (
        <TextField
          name="display_name"
          label={t("Display name")}
          autoComplete="nickname"
          maxLength={60}
          hint={t("Anyone visiting the site can see this name.")}
          describedBy={countId}
          error={errors.display_name}
          required
        />
      ),
    },
    {
      id: "city",
      question: t("Which city are you in?"),
      // Optional: Skip while empty, Next once something is typed (41.3, as the listing form's 38.2).
      nextLabel: city.trim() ? t("Next") : t("Skip"),
      content: ({ countId }) => (
        <TextField
          name="city"
          label={t("City (optional)")}
          autoComplete="address-level2"
          maxLength={80}
          describedBy={countId}
          error={errors.city}
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      ),
    },
    {
      id: "check",
      question: t("One last check"),
      content: ({ countId }) => (
        <div className="space-y-3">
          <CheckField
            id="signup-adult"
            checked={adult}
            onChange={setAdult}
            describedBy={countId}
            error={errors.adult && t(errors.adult)}
            helper={t("You must be at least 18 to use this site.")}
          >
            {t("I'm 18 or older.")}
          </CheckField>
          <CheckField id="signup-terms" checked={terms} onChange={setTerms} error={errors.terms && t(errors.terms)}>
            {t.rich("I agree to the <terms>Terms of use</terms> and <privacy>Privacy policy</privacy>.", {
              terms: (c) => <Link href="/terms" className="underline underline-offset-4">{c}</Link>,
              privacy: (c) => <Link href="/privacy" className="underline underline-offset-4">{c}</Link>,
            })}
          </CheckField>
        </div>
      ),
    },
  ];

  return (
    // action: before hydration (or without scripts) a POST to the Server Action, not a GET with the fields in the URL.
    // With scripts, onSubmit moves between steps and sends through submitWith (js=1).
    <form action={action} onSubmit={onSubmit} noValidate className="space-y-5">
      <input type="hidden" name="locale" value={t.locale} />
      {adult && <input type="hidden" name="adult" value="on" />}
      {terms && <input type="hidden" name="terms" value="on" />}
      <AuthSteps
        flow={flow}
        steps={steps}
        submitLabel={t("Create account")}
        pendingLabel={t("Creating account…")}
        pending={pending}
        identity={shown ? { line: t.rich("Signing up with {email}", { email: <bdi dir="auto">{shown}</bdi> }), changeLabel: t("Change email") } : undefined}
        formError={formError ? <FormError message={formError} /> : undefined}
        footer={
          <p className="text-sm font-bold">
            <Link href="/login" className="inline-flex items-center underline underline-offset-4">
              {t("Already have an account? Sign in")}
            </Link>
          </p>
        }
      />
    </form>
  );
}
