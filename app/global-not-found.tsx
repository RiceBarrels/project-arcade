import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { fontVariables } from "./fonts";
import { BodyHeader, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { BottomNavBar } from "@/components/mobile/bottom-nav";
import { TopBar } from "@/components/mobile/top-bar";
import { ThemeSync } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { I18nProvider } from "@/i18n/client";
import { LOCALE_INFO, localePath } from "@/i18n/config";
import { getClientMessages, getTFor } from "@/i18n/server";
import { ALLOW_SEARCH_INDEXING, DEFAULT_LOCALE, isLocale, SITE_NAME } from "@/lib/site";
import { THEME_COLOR, THEME_SCRIPT } from "@/lib/theme";

// Renders per request (it reads the x-pa-locale header), so no static shell.
// It's a small page with no data fetching, so blocking on it costs nothing.
export const instant = false;

// Same as app/[locale]/layout.tsx: bars reach under the notch, pinch zoom stays allowed.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
  ],
};

/** Language of the dead link: proxy.ts passes it in x-pa-locale; English otherwise. */
async function notFoundLocale() {
  const l = (await headers()).get("x-pa-locale");
  return isLocale(l) ? l : DEFAULT_LOCALE;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = getTFor(await notFoundLocale());
  return {
    title: `${t("Page not found")} | ${SITE_NAME}`,
    description: t("The page or item you were looking for doesn't exist, or it's been taken down."),
    robots: { index: ALLOW_SEARCH_INDEXING, follow: ALLOW_SEARCH_INDEXING },
    icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }] },
  };
}

// Renders outside the [locale] layout, so it brings its own phone chrome
// (top bar + bottom bar) to keep the app feel on a dead link.
export default async function GlobalNotFound() {
  const locale = await notFoundLocale();
  const t = getTFor(locale);
  const info = LOCALE_INFO[locale];
  return (
    // Same theme script as app/[locale]/layout.tsx.
    <html lang={info.htmlLang} dir={info.dir} className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground max-md:h-dvh max-md:overflow-hidden">
        <I18nProvider locale={locale} messages={getClientMessages(locale)}>
          <TopBar />
          <div className="flex flex-1 items-center justify-center p-4 max-md:mb-(--bottom-nav-h) max-md:min-h-0 max-md:overflow-y-auto max-md:overscroll-contain">
            <main className="w-full max-w-md space-y-4 rounded-xl bg-card p-8 text-card-foreground ring-1 ring-foreground/10">
              <p className="text-6xl font-bold">404</p>
              <BodyHeader className="gap-y-4">
                <BodyHeaderTitle className="text-2xl">{t("Nothing on this shelf")}</BodyHeaderTitle>
                <BodyHeaderDescription className="text-muted-foreground">
                  {t("That page or item doesn't exist, or it's been taken down.")}
                </BodyHeaderDescription>
              </BodyHeader>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button asChild>
                  <a href={localePath("/", locale)}>{t("Back to home")}</a>
                </Button>
              </div>
            </main>
          </div>
          <BottomNavBar active={null} />
        </I18nProvider>
        <ThemeSync />
      </body>
    </html>
  );
}
