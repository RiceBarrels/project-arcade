"""Per-language web fonts for project-arcade (docs/font-sources.md).

For each face: one static font per weight (400, 700) limited to the characters we cover, TrueType outlines,
Quicksand's vertical metrics, renamed where the source has a Reserved Font Name; then split into slices
(the interface's own characters first, then the common characters by Unicode block), each a WOFF2 named
by its content hash, and one stylesheet per face with an @font-face per slice and weight (unicode-range,
font-display: swap). Writes public/fonts/<face>/... and lib/font-faces.ts (the stylesheet per locale).

Usage: python3 scripts/build-fonts.py <repo> <downloads dir> [face ...]  (fontTools and brotli; docs/font-sources.md)
"""
import collections, glob, hashlib, io, json, os, re, sys, time
from fontTools.ttLib import TTFont, newTable
from fontTools import subset
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen

REPO, DL = sys.argv[1], sys.argv[2]
# Where to write (the repo itself, or a staging copy): OUTROOT/public/fonts and OUTROOT/lib/font-faces.ts.
OUTROOT = os.environ.get("OUTROOT", REPO)
OUT = os.path.join(OUTROOT, "public", "fonts")
WEIGHTS = (400, 700)
# Quicksand's vertical metrics (units per em 1000): ascent 1000, descent 250, no line gap.
ASC, DESC = 1000, 250

FACES = {
    "han-sc": dict(family="PA Han Rounded SC", src=f"{DL}/rhr-cn/ResourceHanRoundedCN-VF.otf", variable=True, rename=True,
                   locales=["zh"], dicts=["zh"], common="gb2312",
                   source="Resource Han Rounded 1.910 (CN), github.com/CyanoHao/Resource-Han-Rounded"),
    "han-tc": dict(family="PA Han Rounded TC", src=f"{DL}/rhr-tw/ResourceHanRoundedTW-VF.otf", variable=True, rename=True,
                   locales=["zh-hant"], dicts=["zh-hant"], common="big5-1",
                   source="Resource Han Rounded 1.910 (TW), github.com/CyanoHao/Resource-Han-Rounded"),
    "rounded-jp": dict(family="PA Rounded JP", src={400: f"{DL}/mplus/MPLUSRounded1c-Regular.ttf", 700: f"{DL}/mplus/MPLUSRounded1c-Bold.ttf"},
                       variable=False, rename=False, locales=["ja"], dicts=["ja"], common="jis0208",
                       source="M PLUS Rounded 1c, github.com/google/fonts (ofl/mplusrounded1c)"),
    "square-kr": dict(family="PA Square Round KR", src={400: f"{DL}/nanum/NanumSquareRoundR.woff2", 700: f"{DL}/nanum/NanumSquareRoundB.woff2"},
                      variable=False, rename=True, locales=["ko"], dicts=["ko"], common="hangul",
                      source="NanumSquareRound (NAVER), hangeul.pstatic.net/hangeul_static/webfont/NanumSquareRound"),
}

def rng(a, b): return set(range(a, b + 1))
# What Quicksand lacks and these faces add: CJK punctuation and symbols, fullwidth forms, vertical and small forms.
PUNCT = rng(0x3000, 0x303F) | rng(0xFF00, 0xFFEF) | rng(0xFE30, 0xFE4F) | rng(0xFE10, 0xFE1F) | rng(0x3200, 0x32FF) | rng(0x3300, 0x33FF)
KANA = rng(0x3040, 0x309F) | rng(0x30A0, 0x30FF) | rng(0x31F0, 0x31FF)
HANGUL = rng(0xAC00, 0xD7A3) | rng(0x3130, 0x318F) | rng(0x1100, 0x11FF)
HAN = rng(0x4E00, 0x9FFF) | rng(0x3400, 0x4DBF) | rng(0xF900, 0xFAFF)

def encodable(codec, test=None):
    out = set()
    for cp in sorted(HAN):
        try:
            b = chr(cp).encode(codec)
        except UnicodeEncodeError:
            continue
        if len(b) == 2 and (test is None or test(b)):
            out.add(cp)
    return out

def common_set(kind):
    if kind == "gb2312": return encodable("gb2312") | PUNCT                       # 6763 hanzi, levels 1 and 2
    if kind == "big5-1": return encodable("big5", lambda b: 0xA440 <= (b[0] << 8 | b[1]) <= 0xC67E) | PUNCT  # 5401, level 1
    if kind == "jis0208": return encodable("euc_jp") | KANA | PUNCT              # 6355 kanji, levels 1 and 2
    if kind == "hangul": return HANGUL | PUNCT
    raise ValueError(kind)

def interface_text(locale):
    """The characters the site's own text uses in this language, most used first (the dictionary and legal pages)."""
    text = open(os.path.join(REPO, "i18n", "messages", f"{locale}.json"), encoding="utf-8").read()
    for p in glob.glob(os.path.join(REPO, "content", "legal", locale, "*.md")):
        text += open(p, encoding="utf-8").read()
    return collections.Counter(ord(c) for c in text if ord(c) > 0x2E7F)

def to_truetype(font):
    gs = font.getGlyphSet()
    order = font.getGlyphOrder()
    glyf = newTable("glyf"); glyf.glyphOrder = order; glyf.glyphs = {}
    for name in order:
        pen = TTGlyphPen(gs)
        gs[name].draw(Cu2QuPen(pen, max_err=1.0, reverse_direction=True))
        glyf[name] = pen.glyph()
    font["glyf"] = glyf; font["loca"] = newTable("loca")
    for t in ("CFF ", "CFF2", "VORG", "HVAR", "VVAR", "MVAR", "vhea", "vmtx"):
        if t in font: del font[t]
    maxp = newTable("maxp"); maxp.tableVersion = 0x00010000
    for k in ("maxZones", "maxTwilightPoints", "maxStorage", "maxFunctionDefs", "maxInstructionDefs", "maxStackElements", "maxSizeOfInstructions", "maxComponentElements"):
        setattr(maxp, k, 0)
    maxp.maxZones = 1
    font["maxp"] = maxp
    font["head"].glyphDataFormat = 0
    font.sfntVersion = "\0\1\0\0"

def set_metrics(font):
    """Quicksand's line metrics everywhere (no line-height change in mixed lines); Windows clipping box from the glyphs."""
    hh, os2 = font["hhea"], font["OS/2"]
    hh.ascent, hh.descent, hh.lineGap = ASC, -DESC, 0
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = ASC, -DESC, 0
    if os2.version < 4:
        # USE_TYPO_METRICS needs OS/2 version 4 (its extra fields from the font's own outlines and spaces).
        os2.version = 4
        for k, v in (("sxHeight", 500), ("sCapHeight", 700), ("usDefaultChar", 0), ("usBreakChar", 32), ("usMaxContext", 0)):
            if not hasattr(os2, k): setattr(os2, k, v)
    os2.fsSelection |= 1 << 7  # USE_TYPO_METRICS: browsers on Windows take the typo metrics, not the clipping box
    glyf = font["glyf"]
    ymax = max((getattr(glyf[g], "yMax", 0) for g in font.getGlyphOrder()), default=ASC)
    ymin = min((getattr(glyf[g], "yMin", 0) for g in font.getGlyphOrder()), default=-DESC)
    os2.usWinAscent, os2.usWinDescent = max(ASC, ymax), max(DESC, -ymin)

def rename(font, family, weight):
    """Modified versions of fonts with Reserved Font Names must not use them: our own name (copyright and licence kept)."""
    style = "Bold" if weight == 700 else "Regular"
    name = font["name"]
    for rec in list(name.names):
        if rec.nameID in (1, 2, 3, 4, 6, 16, 17, 21, 22, 25):
            name.removeNames(nameID=rec.nameID)
    ps = family.replace(" ", "") + "-" + style
    for nid, val in ((1, family), (2, style), (3, f"{ps};project-arcade"), (4, f"{family} {style}"), (6, ps)):
        name.setName(val, nid, 3, 1, 0x409)
        name.setName(val, nid, 1, 0, 0)
    # The licence and its URL (a source may carry its own text there, NAVER's name for instance), and no
    # embedding restriction: the OFL allows any use, and the files are web fonts.
    name.removeNames(nameID=13)
    name.removeNames(nameID=14)
    name.setName("This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org", 13, 3, 1, 0x409)
    name.setName("https://openfontlicense.org", 14, 3, 1, 0x409)
    font["OS/2"].fsType = 0

def base_font(face, weight, keep):
    """One static TrueType font per weight with only the characters we serve."""
    cfg = FACES[face]
    src = cfg["src"] if isinstance(cfg["src"], str) else cfg["src"][weight]
    f = TTFont(src)
    if "GPOS" in f: del f["GPOS"]  # kerning and proportional punctuation: off by default in CJK text
    opts = subset.Options()
    opts.layout_features = ["locl", "vert", "vrt2", "ccmp", "ljmo", "vjmo", "tjmo"]
    opts.name_IDs = ["*"]; opts.name_languages = ["*"]; opts.notdef_outline = True
    opts.drop_tables += ["GPOS", "DSIG", "vhea", "vmtx", "VORG", "BASE", "JSTF", "meta"]
    # Hints stay through instancing (the CFF2 instancer needs them); the TrueType outlines drawn after have none.
    opts.hinting = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=keep)
    sub.subset(f)
    if cfg["variable"]:
        axes = {"wght": weight}
        if any(a.axisTag == "ROND" for a in f["fvar"].axes):
            axes["ROND"] = 100
        f = instantiateVariableFont(f, axes, updateFontNames=False)
    if "CFF2" in f or "CFF " in f:
        to_truetype(f)
    f["post"].formatType = 3.0
    set_metrics(f)
    if cfg["rename"]:
        rename(f, cfg["family"], weight)
    buf = io.BytesIO(); f.save(buf); buf.seek(0)
    return buf

def ranges(cps):
    cps = sorted(cps); out = []; i = 0
    while i < len(cps):
        j = i
        while j + 1 < len(cps) and cps[j + 1] == cps[j] + 1: j += 1
        out.append(f"U+{cps[i]:X}" if i == j else f"U+{cps[i]:X}-{cps[j]:X}")
        i = j + 1
    return ", ".join(out)

def slices(face, covered):
    """Ordered slices: [(name, codepoints, unicode-range)]; defined in this order, the last ones checked first."""
    cfg = FACES[face]
    ui = collections.Counter()
    for d in cfg["dicts"]: ui.update(interface_text(d))
    ui_cps = [cp for cp, _ in ui.most_common() if cp in covered]
    # Three tiers, most used first: a page mostly needs the first one or two.
    first = set(ui_cps[:200]) | (KANA & covered if face == "rounded-jp" else set())
    second = set(ui_cps[200:400]) - first
    third = set(ui_cps[400:]) - first - second
    rest = covered - first - second - third
    blocks = []
    # The rest by Unicode block: one plain range each (a short stylesheet); a slice holds what we cover in its block.
    edges = [0x1100, 0x3000, 0x3400, 0x4E00] + list(range(0x5000, 0xA000, 0x400)) + [0xA000, 0xAC00] + list(range(0xAE00, 0xD7A4, 0x1600)) + [0xD7A4, 0xF900, 0xFB00, 0xFE10, 0xFF00, 0x10000]
    for a, b in zip(edges, edges[1:]):
        inside = {cp for cp in rest if a <= cp < b}
        if inside:
            blocks.append((f"b{a:04x}", inside, f"U+{a:X}-{b - 1:X}"))
    tiers = [(n, cps) for n, cps in (("ui3", third), ("ui2", second), ("ui1", first)) if cps]
    return blocks + [(n, cps, ranges(cps)) for n, cps in tiers]

def build(face):
    t = time.time()
    cfg = FACES[face]
    probe = TTFont(cfg["src"] if isinstance(cfg["src"], str) else cfg["src"][400], lazy=True)
    has = set(probe.getBestCmap())
    want = common_set(cfg["common"])
    for d in cfg["dicts"]: want |= set(interface_text(d))
    covered = (want & has) - set(range(0, 0x2E80))  # Quicksand keeps everything below (Latin, punctuation)
    parts = slices(face, covered)
    folder = os.path.join(OUT, face); os.makedirs(folder, exist_ok=True)
    for old in glob.glob(os.path.join(folder, "*.woff2")): os.remove(old)
    css = [f"/* {cfg['family']}: {cfg['source']}. SIL Open Font License 1.1 (OFL.txt next to the files, docs/font-sources.md). Generated by the font build, do not edit. */"]
    sizes = collections.defaultdict(int)
    for weight in WEIGHTS:
        base = base_font(face, weight, covered).getvalue()
        for name, cps, urange in parts:
            f = TTFont(io.BytesIO(base))
            opts = subset.Options(); opts.layout_features = ["*"]; opts.name_IDs = ["*"]; opts.name_languages = ["*"]; opts.notdef_outline = True; opts.hinting = False; opts.flavor = "woff2"
            sub = subset.Subsetter(opts); sub.populate(unicodes=cps); sub.subset(f)
            buf = io.BytesIO(); f.flavor = "woff2"; f.save(buf)
            data = buf.getvalue()
            h = hashlib.sha256(data).hexdigest()[:10]
            fname = f"{weight}-{name}.{h}.woff2"
            open(os.path.join(folder, fname), "wb").write(data)
            sizes[(weight, name)] = len(data)
            css.append("@font-face{font-family:\"%s\";font-style:normal;font-weight:%d;font-display:swap;src:url(/fonts/%s/%s) format(\"woff2\");unicode-range:%s}" % (cfg["family"], weight, face, fname, urange))
    text = "\n".join(css) + "\n"
    h = hashlib.sha256(text.encode()).hexdigest()[:10]
    for old in glob.glob(os.path.join(OUT, f"{face}.*.css")): os.remove(old)
    cssname = f"{face}.{h}.css"
    open(os.path.join(OUT, cssname), "w").write(text)
    total = sum(sizes.values())
    tiers = ", ".join(f"{n} {sizes.get((400, n), 0) // 1024}+{sizes.get((700, n), 0) // 1024} KB" for n in ("ui1", "ui2", "ui3"))
    blocks = [v for (w, n), v in sizes.items() if n.startswith("b")]
    print(f"{face}: {len(covered)} chars, {len(parts)} slices x {len(WEIGHTS)} weights, {total // 1024} KB fonts, css {len(text) // 1024} KB, {tiers}, block slices up to {max(blocks, default=0) // 1024} KB, {round(time.time() - t)} s", flush=True)
    return cssname, {f"{w}-{n}": s for (w, n), s in sizes.items()}

if __name__ == "__main__":
    only = sys.argv[3:] or list(FACES)
    # What each face built into (its stylesheet, its locales): kept with the downloads, not in the repo.
    manifest_path = os.path.join(DL, "font-manifest.json")
    manifest = json.load(open(manifest_path)) if os.path.exists(manifest_path) else {}
    for face in only:
        css, sizes = build(face)
        manifest[face] = {"css": css, "family": FACES[face]["family"], "locales": FACES[face]["locales"], "bytes": sizes}
    json.dump(manifest, open(manifest_path, "w"), indent=1, sort_keys=True)
    # The stylesheet per locale, for the layout (app/[locale]/layout.tsx).
    lines = ["// Generated by the font build (docs/font-sources.md). The stylesheet with a locale's own face, if it has one.", "export const LOCALE_FONT_CSS: Partial<Record<string, string>> = {"]
    for face in sorted(manifest):
        for loc in manifest[face]["locales"]:
            lines.append(f'  "{loc}": "/fonts/{manifest[face]["css"]}",')
    lines.append("};")
    os.makedirs(os.path.join(OUTROOT, "lib"), exist_ok=True)
    open(os.path.join(OUTROOT, "lib", "font-faces.ts"), "w").write("\n".join(lines) + "\n")
