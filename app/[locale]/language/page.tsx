import { Suspense } from "react";
import type { Metadata } from "next";
import { LanguageChoices, type LanguageChoice } from "@/components/locale-switcher";
import { BodyHeader, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { TopBar } from "@/components/mobile/top-bar";
import { LOCALE_INFO, LOCALES, type Locale } from "@/i18n/config";
import type { Translator } from "@/i18n/core";
import { alternates, getT, getTFor } from "@/i18n/server";
import { getCurrentUser } from "@/lib/data/session";

// Language page (level 2, opened from the Me page's Language row). Public:
// it works signed out too, so it lives outside /settings and /profile, which
// proxy.ts keeps private. The choice is the pa_locale cookie only. Each
// language's confirm dialog is written here, on the server, in that language
// (getTFor), so the browser never needs another language's dictionary.

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Language"), alternates: await alternates("/language") };
}

export default async function LanguagePage() {
  const t = await getT();
  const names = languageNames(t);
  const choices: LanguageChoice[] = LOCALES.map((l) => ({ locale: l, name: names[l], confirm: confirmIn(l) }));
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back without in-site history (e.g. right after switching, a full load): Me when signed in, else home. */}
      <Suspense fallback={<TopBar back fallback="/" />}>
        <LanguageTopBar />
      </Suspense>
      <BodyHeader>
        <BodyHeaderTitle>{t("Language")}</BodyHeaderTitle>
        <BodyHeaderDescription className="text-muted-foreground">
          {t("Choose the language for the site. Your choice is saved on this device.")}
        </BodyHeaderDescription>
      </BodyHeader>
      <LanguageChoices choices={choices} />
    </div>
  );
}

async function LanguageTopBar() {
  const user = await getCurrentUser().catch(() => null);
  return <TopBar back fallback={user ? "/profile" : "/"} />;
}

/** Each language's name in the page's language (the list's second line). */
function languageNames(t: Translator): Record<Locale, string> {
  return {
    en: t.ctx("language name", "English"),
    zh: t.ctx("language name", "Chinese (Simplified)"),
    "zh-hant": t.ctx("language name", "Chinese (Traditional)"),
    ja: t.ctx("language name", "Japanese"),
    es: t.ctx("language name", "Spanish"),
    fr: t.ctx("language name", "French"),
    ar: t.ctx("language name", "Arabic"),
    tl: t.ctx("language name", "Tagalog"),
    vi: t.ctx("language name", "Vietnamese"),
    ko: t.ctx("language name", "Korean"),
    pt: t.ctx("language name", "Portuguese (Brazil)"),
    ru: t.ctx("language name", "Russian"),
  };
}

/** The confirm dialog for switching to `locale`, in that language. */
function confirmIn(locale: Locale): LanguageChoice["confirm"] {
  const t = getTFor(locale);
  const language = LOCALE_INFO[locale].nativeName;
  return {
    title: t("Switch to {language}?", { language }),
    body: t("The site will show in this language on this device."),
    cancel: t("Cancel"),
    action: t.ctx("language dialog", "Switch"),
  };
}
