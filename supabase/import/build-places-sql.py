#!/usr/bin/env python3
"""Turn a downloaded GeoNames cities dump into SQL (or CSV) for public.places.

OFFLINE and read-only towards everything except the output directory: it never opens a network connection, never
reads environment variables or .env files, never talks to a database, and never extracts the zip to disk (it reads
the one expected member in memory). Python standard library only.

Run it with isolated mode so nothing in the data directory can be imported as code:

    python3 -I supabase/import/build-places-sql.py --input supabase/import/in --out supabase/import/out

--input  a directory that contains ONLY the downloads: cities5000.zip and admin1CodesASCII.txt
--out    a new or empty directory for the generated files. If it is inside a git work tree, git must ignore it
         (supabase/import/.gitignore ignores in/ and out/); otherwise the script refuses, so a 6 MB data file
         cannot end up in a commit by accident.

Data: GeoNames, CC BY 4.0, https://www.geonames.org/ (credit required on the site).
"""
import argparse
import csv
import hashlib
import io
import re
import subprocess
import sys
import zipfile
from decimal import ROUND_HALF_UP, Decimal, InvalidOperation
from pathlib import Path

COLUMNS = ["id", "name", "ascii_name", "admin1_code", "admin1_name", "country_code", "lat", "lng", "population", "timezone"]
RESERVED_ID_FROM = 2_000_000_000          # ids at or above this are used by tests/behavior-test.sql; a real id never gets here
MAX_UNZIPPED = 400 * 1024 * 1024
TZ_RE = re.compile(r"^[A-Za-z0-9_+\-/]{1,64}$")
CODE_RE = re.compile(r"^[A-Za-z0-9._\-]{1,20}$")
CC_RE = re.compile(r"^[A-Z]{2}$")
CENT = Decimal("0.01")


class BadData(Exception):
    pass


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def clean_text(value: str, what: str, line: int, max_len: int = 200) -> str:
    value = value.strip()
    if not value:
        raise BadData(f"line {line}: empty {what}")
    if len(value) > max_len:
        raise BadData(f"line {line}: {what} longer than {max_len}")
    if any(ord(c) < 32 or ord(c) == 127 for c in value) or "\\" in value:
        raise BadData(f"line {line}: control character or backslash in {what}")
    return value


def round2(text: str, lo: int, hi: int, what: str, line: int) -> str:
    try:
        d = Decimal(text)
    except InvalidOperation:
        raise BadData(f"line {line}: {what} is not a number")
    if not d.is_finite() or not (lo <= d <= hi):
        raise BadData(f"line {line}: {what} out of range")
    d = d.quantize(CENT, rounding=ROUND_HALF_UP)
    if d == 0:
        d = Decimal("0.00")                 # no "-0.00"
    return format(d, "f")


def load_admin1(path: Path) -> dict:
    out = {}
    with open(path, encoding="utf-8", newline="") as f:
        for n, row in enumerate(f, 1):
            parts = row.rstrip("\n").split("\t")
            if len(parts) != 4:
                raise BadData(f"admin1CodesASCII.txt line {n}: expected 4 columns")
            out[parts[0]] = parts[1].strip()
    return out


def read_rows(zip_path: Path, member: str, admin1: dict):
    with zipfile.ZipFile(zip_path) as z:
        info = z.infolist()
        if [i.filename for i in info] != [member]:
            raise BadData(f"zip must contain exactly one file named {member}, found {[i.filename for i in info]}")
        if info[0].file_size > MAX_UNZIPPED:
            raise BadData("zip member is unexpectedly large")
        raw = z.read(member)
    text = raw.decode("utf-8")                          # strict: bad bytes stop the run
    rows, seen = [], set()
    for line_no, line in enumerate(text.split("\n"), 1):
        if not line:
            continue
        c = line.split("\t")
        if len(c) != 19:
            raise BadData(f"line {line_no}: expected 19 columns, got {len(c)}")
        gid = int(c[0])
        if not (0 < gid < RESERVED_ID_FROM):
            raise BadData(f"line {line_no}: geonameid {gid} outside the allowed range")
        if gid in seen:
            raise BadData(f"line {line_no}: duplicate geonameid {gid}")
        seen.add(gid)
        cc = c[8].strip().upper()
        if not CC_RE.match(cc):
            raise BadData(f"line {line_no}: bad country code")
        a1 = c[10].strip()
        if a1 and not CODE_RE.match(a1):
            raise BadData(f"line {line_no}: bad admin1 code")
        a1_name = admin1.get(f"{cc}.{a1}") if a1 else None
        if a1_name is not None:
            a1_name = clean_text(a1_name, "admin1 name", line_no)
        pop = int(c[14] or 0)
        if pop < 0 or pop > 2_000_000_000:
            raise BadData(f"line {line_no}: bad population")
        tz = c[17].strip() or None
        if tz is not None and not TZ_RE.match(tz):
            raise BadData(f"line {line_no}: bad timezone")
        rows.append({
            "id": gid,
            "name": clean_text(c[1], "name", line_no),
            "ascii_name": clean_text(c[2], "ascii name", line_no),
            "admin1_code": a1 or None,
            "admin1_name": a1_name,
            "country_code": cc,
            "lat": round2(c[4], -90, 90, "latitude", line_no),
            "lng": round2(c[5], -180, 180, "longitude", line_no),
            "population": pop,
            "timezone": tz,
        })
    rows.sort(key=lambda r: r["id"])
    return rows


def q(v):
    return "null" if v is None else "'" + str(v).replace("'", "''") + "'"


def sql_row(r) -> str:
    return "({id},{name},{asc},{a1c},{a1n},{cc},{lat},{lng},{pop},{tz})".format(
        id=r["id"], name=q(r["name"]), asc=q(r["ascii_name"]), a1c=q(r["admin1_code"]), a1n=q(r["admin1_name"]),
        cc=q(r["country_code"]), lat=r["lat"], lng=r["lng"], pop=r["population"], tz=q(r["timezone"]))


UPSERT_TAIL = (
    "on conflict (id) do update set name = excluded.name, ascii_name = excluded.ascii_name, "
    "admin1_code = excluded.admin1_code, admin1_name = excluded.admin1_name, country_code = excluded.country_code, "
    "lat = excluded.lat, lng = excluded.lng, population = excluded.population, timezone = excluded.timezone;\n"
)


def check_out_dir(out: Path, inp: Path):
    out.mkdir(parents=True, exist_ok=True)
    if any(out.iterdir()):
        raise BadData(f"{out} is not empty; use a new or empty directory")
    if out.resolve() == inp.resolve():
        raise BadData("--out must differ from --input")
    probe = out.resolve()
    for parent in [probe, *probe.parents]:
        if (parent / ".git").exists():
            res = subprocess.run(["git", "-C", str(probe), "check-ignore", "-q", str(probe) + "/x"], capture_output=True)
            if res.returncode != 0:
                raise BadData(f"{out} is inside a git work tree and not ignored by git; choose a directory outside the repo")
            break


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--input", required=True, type=Path)
    ap.add_argument("--out", required=True, type=Path)
    ap.add_argument("--dataset", default="cities5000", choices=["cities500", "cities1000", "cities5000", "cities15000"])
    ap.add_argument("--rows-per-file", type=int, default=5000)
    ap.add_argument("--format", default="sql", choices=["sql", "csv", "both"])
    a = ap.parse_args()
    if not (100 <= a.rows_per_file <= 20000):
        print("--rows-per-file must be between 100 and 20000", file=sys.stderr)
        return 2
    zip_path, admin_path = a.input / f"{a.dataset}.zip", a.input / "admin1CodesASCII.txt"
    try:
        for p in (zip_path, admin_path):
            if not p.is_file():
                raise BadData(f"missing input file {p}")
        extra = sorted(p.name for p in a.input.iterdir() if p.name not in (zip_path.name, admin_path.name))
        if extra:
            raise BadData(f"input directory must contain only the two downloads; also found: {extra}")
        check_out_dir(a.out, a.input)
        admin1 = load_admin1(admin_path)
        rows = read_rows(zip_path, f"{a.dataset}.txt", admin1)
    except (BadData, zipfile.BadZipFile, UnicodeDecodeError, ValueError) as e:
        print(f"STOP: {e}", file=sys.stderr)
        return 1
    if not rows:
        print("STOP: no rows", file=sys.stderr)
        return 1

    files = []                                         # (name, first_row_no, last_row_no, bytes)
    n = len(rows)
    if a.format in ("sql", "both"):
        parts = [rows[i:i + a.rows_per_file] for i in range(0, n, a.rows_per_file)]
        for k, chunk in enumerate(parts, 1):
            first = (k - 1) * a.rows_per_file + 1
            name = f"places-part-{k:03d}.sql"
            head = (f"-- project-arcade places import, part {k} of {len(parts)} (rows {first}-{first + len(chunk) - 1} of {n}).\n"
                    f"-- GeoNames {a.dataset}, CC BY 4.0, https://www.geonames.org/ . Idempotent upsert; run the parts in order.\n"
                    f"insert into public.places ({', '.join(COLUMNS)}) values\n")
            body = ",\n".join(sql_row(r) for r in chunk) + "\n" + UPSERT_TAIL
            data = (head + body).encode("utf-8")
            (a.out / name).write_bytes(data)
            files.append((name, first, first + len(chunk) - 1, len(data)))
    if a.format in ("csv", "both"):
        buf = io.StringIO(newline="")
        w = csv.writer(buf, lineterminator="\n")
        w.writerow(COLUMNS)
        for r in rows:
            w.writerow(["" if r[c] is None else r[c] for c in COLUMNS])
        data = buf.getvalue().encode("utf-8")
        (a.out / "places.csv").write_bytes(data)
        files.append(("places.csv", 1, n, len(data)))

    # Totals the database must reproduce after the load (all ints, so no rounding ambiguity).
    tot = {
        "rows": n,
        "id_sum": sum(r["id"] for r in rows),
        "pop_sum": sum(r["population"] for r in rows),
        "lat_cents_sum": sum(int(Decimal(r["lat"]) * 100) for r in rows),
        "lng_cents_sum": sum(int(Decimal(r["lng"]) * 100) for r in rows),
    }
    top = sorted(rows, key=lambda r: -r["population"])[:5]
    verify = (
        "-- Run in the SQL editor AFTER all parts are loaded (read-only). all_match must be true and bad_scale 0.\n"
        "select count(*) as rows, sum(id)::bigint as id_sum, sum(population)::bigint as pop_sum,\n"
        "       sum(round(lat * 100))::bigint as lat_cents_sum, sum(round(lng * 100))::bigint as lng_cents_sum,\n"
        "       count(*) filter (where scale(lat) > 2 or scale(lng) > 2) as bad_scale,\n"
        f"       (count(*) = {tot['rows']} and sum(id) = {tot['id_sum']} and sum(population) = {tot['pop_sum']}\n"
        f"        and sum(round(lat * 100)) = {tot['lat_cents_sum']} and sum(round(lng * 100)) = {tot['lng_cents_sum']}\n"
        "        and count(*) filter (where scale(lat) > 2 or scale(lng) > 2) = 0) as all_match\n"
        "from public.places where id < 2000000000;\n\n"
        "-- Spot check: the five largest places; compare with the list in MANIFEST.txt.\n"
        "select id, name, admin1_name, country_code, lat, lng, population from public.places\n"
        f"where id in ({', '.join(str(r['id']) for r in top)}) order by population desc;\n"
    )
    (a.out / "verify.sql").write_text(verify, encoding="utf-8")

    lines = [
        f"GeoNames {a.dataset} import for public.places",
        "Data: GeoNames, CC BY 4.0, https://www.geonames.org/ (credit line required on the site).",
        f"input {zip_path.name} sha256 {sha256(zip_path)}",
        f"input {admin_path.name} sha256 {sha256(admin_path)}",
        "coordinates rounded to 2 decimals, half up", "",
        f"rows {tot['rows']}", f"id_sum {tot['id_sum']}", f"pop_sum {tot['pop_sum']}",
        f"lat_cents_sum {tot['lat_cents_sum']}", f"lng_cents_sum {tot['lng_cents_sum']}", "",
        "largest places (compare with verify.sql second query):",
        *[f"  {r['id']}  {r['name']}, {r['admin1_name'] or '-'}, {r['country_code']}  {r['lat']} {r['lng']}  pop {r['population']}" for r in top], "",
        "files:",
        *[f"  {name}  rows {f}-{l}  {size} bytes  sha256 {sha256(a.out / name)}" for name, f, l, size in files],
    ]
    (a.out / "MANIFEST.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")

    total = sum(s for *_, s in files)
    print(f"ok: {n} rows, {len(files)} file(s), {total / 1e6:.1f} MB in {a.out}")
    print("next: read MANIFEST.txt, then follow supabase/import/README.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
