"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

// Required confirmation checkbox with optional helper and inline error.
export function CheckField({
  id,
  checked,
  onChange,
  error,
  helper,
  describedBy: extraDescribedBy,
  children,
}: {
  id: string;
  /** More ids for aria-describedby, read first (a stepped form's "Step n of total"). */
  describedBy?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  helper?: React.ReactNode;
  children: React.ReactNode;
}) {
  const describedBy =
    [extraDescribedBy, helper ? `${id}-help` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="space-y-1">
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(v) => onChange(v === true)}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className="mt-2.5 size-5"
        />
        <Label htmlFor={id} className="block flex-1 cursor-pointer py-2 leading-snug">
          <span>{children}</span>
        </Label>
      </div>
      {helper && (
        <p id={`${id}-help`} className="ps-8 text-xs">
          {helper}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="ps-8 text-sm font-bold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
