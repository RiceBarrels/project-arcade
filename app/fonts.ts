import { Quicksand, Rubik } from "next/font/google";

// The theme's font (app/globals.css, tweakcn): Quicksand, self-hosted by
// next/font and preloaded on every page. It covers Latin and Vietnamese only,
// and stays first in every language's stack (globals.css, "Languages").
// After it, per language (docs/font-sources.md):
// - Arabic and Russian: Rubik (its Arabic and Cyrillic only), here. Not
//   preloaded: the browser fetches it only for text in those scripts, so only
//   on those languages' pages.
// - Chinese, Japanese and Korean: our own subsets in public/fonts, each in its
//   own stylesheet that only that language's pages link (lib/font-faces.ts,
//   app/[locale]/layout.tsx), split by unicode-range so a page fetches only the
//   parts its text needs.
// No metric-adjusted fallback face: that face is local Arial, which has Arabic
// and Cyrillic and would win over the stack for them. Mono and serif are the
// theme's system stacks (no download).

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin", "latin-ext", "vietnamese"],
  adjustFontFallback: false,
  fallback: [],
});

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["arabic", "cyrillic", "cyrillic-ext"],
  weight: "variable",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: [],
});

export const fontVariables = `${quicksand.variable} ${rubik.variable}`;
