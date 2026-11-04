# Font sources and licences

Quicksand stays first in every language's stack. After it, each language gets a rounded face for the scripts Quicksand lacks (app/globals.css, "Languages"):

| Language | Face (CSS family) | From | Licence |
|---|---|---|---|
| zh (Simplified) | PA Han Rounded SC | Resource Han Rounded 1.910 (CN), github.com/CyanoHao/Resource-Han-Rounded (release v1.910, RHR-CFF2-CN-1.910.7z) | SIL OFL 1.1. © 2018–2022 Cyano Hao; portions © 2014–2021 Adobe, Reserved Font Name "Source" |
| zh-hant (Traditional) | PA Han Rounded TC | Resource Han Rounded 1.910 (TW), same release (RHR-CFF2-TW-1.910.7z) | as above |
| ja | PA Rounded JP | M PLUS Rounded 1c (Regular, Bold), github.com/google/fonts, ofl/mplusrounded1c | SIL OFL 1.1. © 2016 The Rounded M+ Project Authors (no Reserved Font Name) |
| ko | PA Square Round KR | NanumSquareRound (Regular, Bold), NAVER's web font files at hangeul.pstatic.net/hangeul_static/webfont/NanumSquareRound/ | NAVER's Nanum font licence, SIL OFL 1.1, with Reserved Font Names (see below) |
| ar, ru | Rubik (Arabic and Cyrillic only) | next/font/google, built in (app/fonts.ts) | SIL OFL 1.1 (Google Fonts) |

en, es, fr, pt, tl and vi use Quicksand only.

NanumSquareRound's licence, as far as it could be checked on 2026-11-03:
- NAVER's font page, https://hangeul.naver.com/fonts/search?f=nanum, lists NanumSquareRound with "저작권 : 오픈 라이선스 (상업적 사용 허용)" (open licence, commercial use allowed). It links no licence text; the full text ships in NAVER's download package, which was not downloaded.
- NAVER's licence notice for the Nanum fonts, as a third-party copy of its 2010 version shows it (github.com/jinto/watermark_pdf, NanumLicense.txt): "Copyright (c) 2010, NAVER Corporation (http://www.nhncorp.com), with Reserved Font Name Nanum, Naver Nanum, NanumGothic, Naver NanumGothic, NanumMyeongjo, Naver NanumMyeongjo, NanumBrush, Naver NanumBrush, NanumPen, Naver NanumPen, Naver NanumGothicEco, NanumGothicEco, Naver NanumMyeongjoEco, NanumMyeongjoEco, Naver NanumGothicLight, NanumGothicLight, NanumBarunGothic, Naver NanumBarunGothic," followed by "This Font Software is licensed under the SIL Open Font License, Version 1.1." That version predates NanumSquareRound (2017); later copies seen elsewhere add NanumSquareRound to the list, but not on a NAVER page.
- Either way our Korean files carry no "Nanum" or "NanumSquareRound" in any font name (name IDs 1 to 6, 16, 17), only NAVER's copyright (ID 0) and trademark (ID 7) notices, which stay.
- Before public launch: verify against the licence file in NAVER's official zip (the basis above was accepted for the private beta, 2026-11-03).

The OFL allows web use, subsetting and redistribution. Our files are modified versions (subset, static weights, TrueType outlines, Quicksand's line metrics). A modified version must not carry a Reserved Font Name, so the Chinese and Korean files are renamed inside the font (name table) and in the CSS ("PA ..."). In every file the original copyright notice (name ID 0) stays, the licence notice and its URL are the OFL's (IDs 13 and 14), and the embedding flag (fsType) is 0; public/fonts/&lt;face&gt;/OFL.txt holds the full licence with each face's copyright.

## How they load
- Chinese, Japanese and Korean: public/fonts/&lt;face&gt;.&lt;hash&gt;.css, linked only on that language's pages (app/[locale]/layout.tsx, from lib/font-faces.ts). Each weight is split into slices, each with its own `unicode-range`, so a page downloads only the slices its text needs:
  - the interface's own characters (the language's dictionary and legal pages), in three tiers, most used first;
  - the common characters (GB2312 for Simplified, Big5 level 1 for Traditional, JIS X 0208 for Japanese, all Hangul for Korean), by Unicode block, for user text.
- Characters outside these fall through to the system's CJK font, which is next in the stack.
- Weights: 400 and 700 only. The UI's 500 renders with 400 and its 600 with 700 (CSS font matching). `font-display: swap`, no preload. File names carry a content hash, and the .woff2 and .css files under /fonts/ are served `immutable` (next.config.ts; OFL.txt is not). The proxy skips /fonts/ (proxy.ts).
- Rubik: next/font/google with `preload: false`, Arabic and Cyrillic subsets only. Its @font-face rules are on every page, but the browser fetches it only for Arabic or Cyrillic text.

## First load, before and after (home page, phone, empty cache, 2026-11-03)
| Language | Fonts before | Fonts after | Page total after |
|---|---|---|---|
| en | 63 KB | 63 KB | 507 KB |
| zh | 63 KB | 386 KB | 875 KB |
| zh-hant | 63 KB | 563 KB (2 slices for item titles) | 1053 KB |
| ja | 63 KB | 291 KB | 782 KB |
| ko | 63 KB | 154 KB | 643 KB |
| ar | 63 KB | 95 KB | 585 KB |
| ru | 63 KB | 78 KB | 572 KB |

Later pages reuse the cached slices.

## Rebuilding
`python3 scripts/build-fonts.py <repo> <downloads> [face ...]` with fontTools and brotli. `<downloads>` holds the sources above, unchanged:
- rhr-cn/ResourceHanRoundedCN-VF.otf and rhr-tw/ResourceHanRoundedTW-VF.otf (extracted from the 7z releases);
- mplus/MPLUSRounded1c-{Regular,Bold}.ttf;
- nanum/NanumSquareRound{R,B}.woff2.

It rewrites public/fonts/&lt;face&gt;/ (keep its OFL.txt) and lib/font-faces.ts. Rebuild when the dictionaries gain many new characters: new characters still render, from a common slice or the system font, only less efficiently.
