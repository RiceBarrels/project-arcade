"use client";

import { useId, useRef } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { FLAT_LIST, FLAT_ROW } from "@/components/flat-list";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

/** One row of the Language page, made on the server (app/[locale]/language/page.tsx). */
export interface LanguageChoice {
  locale: Locale;
  /** The language's name in the page's language ("French" on an English page). */
  name: string;
  /** The confirm dialog, written in this language itself, so no other dictionary reaches the browser. */
  confirm: { title: string; body: string; cancel: string; action: string };
}


/**
 * The Language page's list: one flat list (components/flat-list.ts), a row per language (a real
 * button): its own name on the first line (in its own language and
 * direction), its name in the page's language below (left out when the two
 * are the same), and a check on the current one, which screen readers hear
 * from aria-current. Tapping another language asks first, in that language
 * (a shadcn AlertDialog); Switch opens the same page in it. Cancel or Escape
 * close it (as an alert dialog, a tap outside does nothing) and focus goes
 * back to the row. The current row does nothing.
 */
export function LanguageChoices({ choices }: { choices: LanguageChoice[] }) {
  const t = useT();
  const locale = useLocale();
  return (
    <ul aria-label={t("Language")} className={FLAT_LIST}>
      {choices.map((c) => {
        const info = LOCALE_INFO[c.locale];
        const current = c.locale === locale;
        const row = (
          <button type="button" aria-current={current || undefined} className={FLAT_ROW}>
            <span className="min-w-0 flex-1">
              {/* The row follows the page direction; only the name is isolated in its own language and direction. */}
              <span className="block font-semibold">
                <bdi lang={info.htmlLang} dir={info.dir}>
                  {info.nativeName}
                </bdi>
              </span>
              {c.name !== info.nativeName && <span className="block text-sm text-muted-foreground">{c.name}</span>}
            </span>
            {current && <Check aria-hidden className="size-5 shrink-0 text-primary" />}
          </button>
        );
        return (
          <li key={c.locale}>
            {current ? row : <ConfirmSwitch choice={c}>{row}</ConfirmSwitch>}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The question before switching, written in the language chosen, with its
 * lang and direction on the dialog. Switch keeps the dialog open while the new
 * page loads (a full load, replacing this page in the history).
 */
function ConfirmSwitch({ choice, children }: { choice: LanguageChoice; children: React.ReactElement }) {
  const info = LOCALE_INFO[choice.locale];
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent lang={info.htmlLang} dir={info.dir}>
        <AlertDialogHeader>
          <AlertDialogTitle>{choice.confirm.title}</AlertDialogTitle>
          <AlertDialogDescription>{choice.confirm.body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{choice.confirm.cancel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              switchTo(choice.locale, true);
            }}
          >
            {choice.confirm.action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
