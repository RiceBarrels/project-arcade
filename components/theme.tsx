"use client";

import { useId, useLayoutEffect, useSyncExternalStore } from "react";
import { Check, ChevronDown, Monitor, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buttonVariants } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { applyTheme, keepThemeMeta, readThemePref, setThemePref, subscribeTheme, THEME_PREFS, type ThemePref } from "@/lib/theme";

// Theme controls (lib/theme.ts). Copy: docs/copy-en.md section 24.

const LABEL: Record<ThemePref, string> = { system: msg("System"), light: msg("Light"), dark: msg("Dark") };
const HINT: Record<ThemePref, string> = {
  system: msg("System follows your device setting."),
  light: msg("Light always uses the light theme."),
  dark: msg("Dark always uses the dark theme."),
};
const ICON = { system: Monitor, light: Sun, dark: Moon };

/** The stored choice. Renders as "system" until hydrated (the server can't know it). */
function useThemePref() {
  return useSyncExternalStore(subscribeTheme, readThemePref, () => "system" as const);
}

const noSubscribe = () => () => {};
/**
 * false in the server render and during hydration, true after. Until then the
 * stored choice isn't known: show no choice rather than a wrong one (the CSS
 * from <html data-theme-pref> covers what's visible).
 */
function useHydrated() {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

/**
 * Keeps <html> in step with the choice: when the device switches light/dark,
 * when another tab changes it, and after React's dev-only remount of <html>
 * drops the class the head script set; and keeps the theme-color meta across
 * client-side navigations. In the root layouts.
 */
export function ThemeSync() {
  useLayoutEffect(() => {
    applyTheme();
    const stopMeta = keepThemeMeta();
    const stopTheme = subscribeTheme(() => applyTheme());
    return () => {
      stopMeta();
      stopTheme();
    };
  }, []);
  return null;
}

/**
 * The current choice's icon, picked by CSS from <html data-theme-pref> (set by
 * the head script), so it is right on the first paint, before hydration.
 */
function CurrentIcon({ className }: { className: string }) {
  return (
    <>
      <Monitor aria-hidden className={`${className} [[data-theme-pref=dark]_&]:hidden [[data-theme-pref=light]_&]:hidden`} />
      <Sun aria-hidden className={`${className} hidden [[data-theme-pref=light]_&]:block`} />
      <Moon aria-hidden className={`${className} hidden [[data-theme-pref=dark]_&]:block`} />
    </>
  );
}

/**
 * The current choice in words, for the Settings row and the footer menu.
 * Shown by CSS from <html data-theme-pref> (like CurrentIcon), so it is right
 * on the first paint; screen readers get the same words from the stored choice.
 */
export function CurrentThemeLabel({ className = "" }: { className?: string }) {
  const t = useT();
  const pref = useThemePref();
  const hydrated = useHydrated();
  return (
    <span className={className}>
      <span aria-hidden className="[[data-theme-pref=dark]_&]:hidden [[data-theme-pref=light]_&]:hidden">
        {t(LABEL.system)}
      </span>
      <span aria-hidden className="hidden [[data-theme-pref=light]_&]:inline">
        {t(LABEL.light)}
      </span>
      <span aria-hidden className="hidden [[data-theme-pref=dark]_&]:inline">
        {t(LABEL.dark)}
      </span>
      {hydrated && <span className="sr-only">{t(LABEL[pref])}</span>}
    </span>
  );
}

/**
 * Footer entry, laid out like the footer language menu: the current choice,
 * opening a menu with the three (docs/copy-en.md sections 24 and 27). Picking
 * one applies it and closes the menu. The full choice is the Appearance page.
 */
export function ThemeMenu() {
  const t = useT();
  const pref = useThemePref();
  const hydrated = useHydrated();
  const id = useId();
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {/* Named "Theme: {choice}" (the visible text is the choice). */}
        <button
          type="button"
          aria-label={hydrated ? t("Theme: {theme}", { theme: t(LABEL[pref]) }) : t("Theme")}
          className={buttonVariants({ variant: "ghost" })}
        >
          <CurrentIcon className="size-4" />
          <CurrentThemeLabel />
          <ChevronDown aria-hidden className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} collisionPadding={8} aria-labelledby={`${id}-h`} className="w-72">
        <DropdownMenuLabel id={`${id}-h`}>{t("Theme")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={pref} onValueChange={(v) => setThemePref(v as ThemePref)}>
          {THEME_PREFS.map((p) => {
            const Icon = ICON[p];
            return (
              <DropdownMenuRadioItem
                key={p}
                value={p}
                aria-labelledby={`${id}-${p}-l`}
                aria-describedby={`${id}-${p}-d`}
                className="items-start py-2"
              >
                <Icon aria-hidden className="mt-0.5 size-4" />
                <span className="min-w-0">
                  <span id={`${id}-${p}-l`} className="block font-semibold">
                    {t(LABEL[p])}
                  </span>
                  <span id={`${id}-${p}-d`} className="mt-0.5 block">
                    {t(HINT[p])}
                  </span>
                </span>
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * The Appearance page's list: the three choices as one radio group, applied
 * at once (nothing reloads, so arrow keys may switch as they move), the
 * current one marked with a check, like the Language page.
 */
export function ThemeChoices() {
  const t = useT();
  const pref = useThemePref();
  const hydrated = useHydrated();
  const id = useId();
  // Nothing selected until the stored choice is known (a reload with Dark saved must not flash System).
  const current = hydrated ? pref : "";
  return (
    <RadioGroup aria-label={t("Theme")} value={current} onValueChange={(v) => setThemePref(v as ThemePref)} className="gap-3">
      {THEME_PREFS.map((p) => {
        const Icon = ICON[p];
        return (
          <label
            key={p}
            htmlFor={`${id}-${p}`}
            className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border bg-card px-4 py-3 text-card-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-[[data-state=checked]]:border-primary"
          >
            <RadioGroupItem id={`${id}-${p}`} value={p} aria-labelledby={`${id}-${p}-l`} aria-describedby={`${id}-${p}-d`} />
            <Icon aria-hidden className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">
              <span id={`${id}-${p}-l`} className="block text-lg font-semibold">
                {t(LABEL[p])}
              </span>
              <span id={`${id}-${p}-d`} className="block text-sm text-muted-foreground">
                {t(HINT[p])}
              </span>
            </span>
            {current === p && <Check aria-hidden className="size-5 shrink-0 text-primary" />}
          </label>
        );
      })}
    </RadioGroup>
  );
}
