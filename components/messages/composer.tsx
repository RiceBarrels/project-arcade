"use client";

import { useId, useRef, useState } from "react";
import { Send } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { useT } from "@/i18n/client";
import { isSendKey, useAutogrow, useEnterSends } from "./composer-input";
import { MESSAGE_MAX } from "./types";

/** The counter shows from here on (plan 4.6). */
const COUNT_FROM = 1800;

/**
 * A chat's composer, the column's last row (chat-column.tsx). The draft
 * lives here, in memory only (never in storage): it survives switching chats
 * and coming back, since Next keeps recent pages mounted, and goes with a
 * sign-out's full page load. Sending hands the trimmed text to `onSend`
 * (the chat's store shows it at once, "Sending…", and marks it if it fails)
 * and empties the box; focus stays in it, so the phone's keyboard stays up:
 * the Send button never takes focus from a pointer (mousedown), and the box
 * is focused again after sending.
 *
 * Enter sends with a mouse or trackpad, Shift + Enter adds a line; on touch
 * screens Enter adds a line; Ctrl or Cmd + Enter sends everywhere; never in
 * the middle of composing with an input method (composer-input.ts). The box
 * grows from one line to eight. The counter appears near the limit.
 */
export function Composer({
  name,
  onSend,
  fieldId,
  hint,
  error = null,
}: {
  /** The other person's name, for the label and placeholder. */
  name: string;
  onSend: (body: string) => void;
  /** The text box's id, for the log's "Skip to message box" link. */
  fieldId?: string;
  /** A line under the box (the meeting-address reminder while a loan is on). */
  hint?: React.ReactNode;
  /** Why the last send failed, translated, shown under the box. */
  error?: React.ReactNode;
}) {
  const t = useT();
  const own = useId();
  const id = fieldId ?? `${own}-body`;
  const countId = `${own}-count`;
  const box = useRef<HTMLTextAreaElement>(null);
  const [body, setBody] = useState("");
  const enterSends = useEnterSends();
  useAutogrow(box, body);
  const label = t.ctx("composer placeholder", "Message {name}", { name });
  const counted = body.length > COUNT_FROM;

  function send() {
    const text = body.trim();
    if (!text) return;
    onSend(text);
    setBody("");
    // Still inside the tap: the keyboard stays (focus may have left on the way, depending on the browser).
    box.current?.focus({ preventScroll: true });
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="flex shrink-0 flex-col gap-1.5 pt-2 pb-3 md:px-4 md:pb-4"
    >
      <Label htmlFor={id} className="sr-only">
        {label}
      </Label>
      <InputGroup>
        <InputGroupTextarea
          ref={box}
          id={id}
          name="body"
          rows={1}
          value={body}
          maxLength={MESSAGE_MAX}
          placeholder={label}
          dir="auto"
          aria-describedby={counted ? countId : undefined}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (!isSendKey(e, enterSends)) return;
            e.preventDefault();
            send();
          }}
          className="min-h-[calc(1lh_+_1rem)] max-h-[calc(8lh_+_1rem)]"
        />
        <InputGroupAddon align="inline-end" className="self-end">
          {/* "sm": the button's own 44px height. The text box keeps focus (and the phone's keyboard stays up):
              mousedown's default is what moves focus. Not pointerdown: in WebKit that also cancels the tap's click. */}
          <InputGroupButton type="submit" size="sm" variant="default" aria-label={t("Send")} onMouseDown={(e) => e.preventDefault()}>
            <Send aria-hidden className="rtl:-scale-x-100" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {counted && (
        <p id={countId} className="text-end text-xs font-medium text-muted-foreground max-md:text-foreground">
          {t("{count} / {max}", { count: t.number(body.length), max: t.number(MESSAGE_MAX) })}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs font-bold text-destructive">
          {error}
        </p>
      )}
      {hint && <p className="text-xs text-muted-foreground max-md:text-foreground">{hint}</p>}
    </form>
  );
}
