"use client";

import { useId, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLocale, useT } from "@/i18n/client";
import { LOCALE_INFO, LOCALES, localePath, switchLocalePath, type Locale } from "@/i18n/config";
import { safeNextPath } from "@/lib/domain";
import { isLocale, LOCALE_COOKIE } from "@/lib/site";

/**
 * Remember the choice (proxy.ts sends "/" there; cookie only, not the
 * account) and open the same page in that language. A full load, so
 * <html lang/dir> and the language's fonts come with it. `replace`: the
 * language page swaps itself, so Back doesn't return to it in the old language.
 */
function switchTo(value: string, replace = false) {
  if (!isLocale(value)) return;
  document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
  const { pathname, search, hash, origin } = window.location;
  // A same-site ?next= (the sign-in page's way back) moves to the new language too.
  const params = new URLSearchParams(search);
  const next = params.get("next");
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    const u = new URL(next, origin);
    if (u.origin === origin) params.set("next", safeNextPath(switchLocalePath(u.pathname, value) + u.search + u.hash, localePath("/", value)));
  }
  const query = params.toString();
  // Through safeNextPath too: an odd path ("/en//x") must never become a protocol-relative URL.
  const to = safeNextPath(switchLocalePath(pathname, value), localePath("/", value)) + (query ? `?${query}` : "") + hash;
  if (replace) window.location.replace(to);
  else window.location.assign(to);
}

/**
 * Footer language switcher: a menu of the 12 languages (shadcn DropdownMenu,
 * like the theme menu). Each option is written in its own language and
 * tagged with it; the current one is checked. Phones also have the Language
 * page (app/[locale]/language), opened from the Me page.
 */
export function LocaleSwitcher() {
  const id = useId();
  const t = useT();
  const locale = useLocale();
  const info = LOCALE_INFO[locale];
  const checked = useRef<HTMLDivElement>(null);

  return (
    <DropdownMenu
      modal={false}
      // Start on the current language, not the first in the list (after Radix's own focus).
      onOpenChange={(open) => open && requestAnimationFrame(() => checked.current?.focus())}
    >
      <DropdownMenuTrigger asChild>
        {/* Name "Language" plus the current language, which is the visible text. */}
        <button
          type="button"
          aria-labelledby={`${id}-l ${id}-v`}
          className={buttonVariants({ variant: "ghost" })}
        >
          <Globe aria-hidden className="size-4" />
          <span id={`${id}-l`} hidden>
            {t("Language")}
          </span>
          <span id={`${id}-v`} lang={info.htmlLang} dir={info.dir}>
            {info.nativeName}
          </span>
          <ChevronDown aria-hidden className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} collisionPadding={8} aria-labelledby={`${id}-h`} className="w-60">
        <DropdownMenuLabel id={`${id}-h`}>{t("Language")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={locale} onValueChange={(v) => v !== locale && switchTo(v)}>
          {LOCALES.map((l) => (
            <DropdownMenuRadioItem key={l} ref={l === locale ? checked : undefined} value={l} lang={LOCALE_INFO[l].htmlLang}>
              <span dir={LOCALE_INFO[l].dir}>{LOCALE_INFO[l].nativeName}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * The Language page's list: one radio per language, in its own language, the
 * current one marked with a check. Picking only selects; Save switches. A
 * radio group selects on arrow keys, so switching on select would reload the
 * page at every arrow press.
 */
export function LanguageChoices() {
  const id = useId();
  const t = useT();
  const locale = useLocale();
  const [picked, setPicked] = useState<Locale>(locale);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (picked !== locale) switchTo(picked, true);
      }}
    >
      <RadioGroup
        aria-label={t("Language")}
        value={picked}
        onValueChange={(v) => isLocale(v) && setPicked(v)}
        className="gap-3 sm:grid-cols-2"
      >
        {LOCALES.map((l) => {
          const info = LOCALE_INFO[l];
          return (
            <label
              key={l}
              htmlFor={`${id}-${l}`}
              className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border bg-card px-4 py-2 text-card-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-[[data-state=checked]]:border-primary"
            >
              <RadioGroupItem id={`${id}-${l}`} value={l} lang={info.htmlLang} aria-labelledby={`${id}-${l}-l`} />
              {/* The row follows the page direction; only the name is isolated in its own language and direction. */}
              <span className="min-w-0 flex-1 text-start text-lg font-semibold">
                <bdi id={`${id}-${l}-l`} lang={info.htmlLang} dir={info.dir}>
                  {info.nativeName}
                </bdi>
              </span>
              {l === locale && <Check aria-hidden className="size-5 shrink-0 text-primary" />}
            </label>
          );
        })}
      </RadioGroup>
      <Button type="submit" size="lg" disabled={picked === locale}>
        {t("Save")}
      </Button>
    </form>
  );
}
