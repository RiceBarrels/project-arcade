import path from "node:path";
import type { NextConfig } from "next";
import type { Locale } from "./lib/site";

// The languages as a path pattern, for the redirects below: "(en|zh|zh-hant|...)".
// Typed out because the config can't load lib/site.ts when it runs (its "@/"
// import doesn't resolve from here); the types keep the list equal to LOCALES:
// a missing or unknown language fails the type check.
const LOCALE_LIST = ["en", "zh", "zh-hant", "ja", "es", "fr", "ar", "tl", "vi", "ko", "pt", "ru"] as const satisfies readonly Locale[];
const EVERY_LOCALE: [Exclude<Locale, (typeof LOCALE_LIST)[number]>] extends [never] ? true : never = true;
const LOCALE_PATTERN = EVERY_LOCALE && `(${LOCALE_LIST.join("|")})`;

// Item photos come from this project's public "item-photos" Storage bucket only.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseUrl ? [new URL(`${supabaseUrl}/storage/v1/object/public/item-photos/**`)] : [],
  },
  // Dev only (ignored by builds): lets a phone on the home network open the dev server by its LAN address,
  // and the owner open it away from home through a Cloudflare quick tunnel (random *.trycloudflare.com name).
  allowedDevOrigins: ["192.168.1.*", "*.trycloudflare.com"],
  /* config options here */
  experimental: {
    agentFeedback: false,
    // No upgrade reminders in `next dev` / `next build`, and no upgrade block in AGENTS.md (owner, 2026-12-21);
    // the release session checks security advisories before every release instead.
    agentUpgrade: false,
    // Real 404 page for proxy-rejected URLs (unknown locale, unknown item/profile id).
    globalNotFound: true,
  },
  // Checked before proxy.ts, so old links (with or without a language) still land;
  // the query string goes along (a link without a language then gets one from proxy.ts).
  // Only real languages: /xx/browse is a 404 from proxy.ts, not a redirect to one.
  // - "List" became "Lending": the listing form moved from /list to /lending/new.
  // - Browse became part of Home: a search or filter shows its results on the
  //   home page (components/catalogue/params.ts), so /browse?q=tent opens /?q=tent.
  async redirects() {
    return [
      { source: "/list", destination: "/lending/new", permanent: true },
      { source: `/:locale${LOCALE_PATTERN}/list`, destination: "/:locale/lending/new", permanent: true },
      { source: "/browse", destination: "/", permanent: true },
      { source: `/:locale${LOCALE_PATTERN}/browse`, destination: "/:locale", permanent: true },
    ];
  },
  // Every response:
  // - location only for this site's own pages, never for a frame from another
  //   site. The pages ask for it on the home page once it has loaded, and when
  //   someone taps a button for it (Near me, Nearest, "Use my current location"
  //   in the listing form); components/my-position.ts has the rules;
  // - links send only the site's origin, never the path or query (?q= search
  //   words), to other sites and to this one alike.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Permissions-Policy", value: "geolocation=(self)" },
          { key: "Referrer-Policy", value: "strict-origin" },
        ],
      },
      {
        // Our web fonts and their stylesheets (public/fonts): every such file name carries a hash of its content.
        source: "/fonts/:file(.+\\.(?:woff2|css))",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  cacheComponents: true,
  // Legal pages read their Markdown at render time (lib/legal.ts).
  outputFileTracingIncludes: { "/[locale]/terms": ["./content/legal/**"], "/[locale]/privacy": ["./content/legal/**"] },
  partialPrefetching: true,
  turbopack: {
    // Pin the root to this repo; a stray bun.lock in the home directory otherwise confuses root detection.
    root: path.resolve(import.meta.dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
