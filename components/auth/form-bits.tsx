"use client";

import { startTransition, type ChangeEvent, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/i18n/client";
import { safeNextPath } from "@/lib/domain";
import { EMAIL_SENDER } from "@/lib/site";

// Small shared pieces for the auth forms. `label` and `hint` arrive translated;
// `error` and `message` are msg() keys from lib/auth/actions.ts, translated here.

export function TextField({
  name,
  label,
  type = "text",
  autoComplete,
  error,
  hint,
  minLength,
  maxLength,
  required,
  describedBy: extraDescribedBy,
  autoCapitalize,
  spellCheck,
  value,
  onChange,
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  error?: string;
  hint?: string;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
  /** More ids for aria-describedby, read first (a stepped form's "Step n of total"). */
  describedBy?: string;
  autoCapitalize?: string;
  spellCheck?: boolean;
  /** Controlled, when the form needs the value as it's typed. */
  value?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  const t = useT();
  const id = `field-${name}`;
  const describedBy =
    [extraDescribedBy, hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="font-bold">{label}</Label>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={maxLength}
        required={required}
        autoCapitalize={autoCapitalize}
        spellCheck={spellCheck}
        value={value}
        onChange={onChange}
        aria-invalid={!!error}
        aria-describedby={describedBy}
      />
      {hint && <p id={`${id}-hint`} className="text-xs">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="text-sm font-bold text-destructive">{t(error)}</p>}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  const t = useT();
  if (!message) return null;
  return (
    <p role="alert" className="text-sm font-bold text-destructive">
      {t(message, { sender: EMAIL_SENDER })}
    </p>
  );
}

export function FormOk({ message }: { message?: string }) {
  const t = useT();
  if (!message) return null;
  return (
    <p role="status" className="rounded-lg bg-secondary p-3 text-sm font-bold text-secondary-foreground">
      {t(message)}
    </p>
  );
}

/**
 * Submit handler that dispatches a useActionState action without React's
 * automatic form reset, so a validation error doesn't wipe what was typed.
 * It adds js=1: signIn and signUp then return their target ({ to }) instead
 * of redirecting, and the form leaves with leaveTo. Posts made without
 * scripts (or before hydration) don't carry it and still redirect.
 */
export function submitWith(dispatch: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("js", "1");
    startTransition(() => dispatch(fd));
  };
}

/**
 * After a successful sign-in or sign-up: a full page load at the returned
 * target (as sign-out does), so everything renders with the new session.
 * The target is checked again here (same-site, with a locale) and falls back
 * to `fallback`; `next` from the URL is never used. location.replace drops
 * the form's own entry, so Back doesn't return to it.
 */
export function leaveTo(to: string, fallback: string) {
  location.replace(safeNextPath(to, fallback));
}
