# Loading the GeoNames cities into `public.places`

## Runbook (what the user does, in this order)

Status on 2026-10-31 (read-only check of the live database): step 2 is done (10 is applied, `public.places` exists and is empty, 0 rows); steps 3 to 5 are still to do. The 24 slices and `verify.sql` were re-checked against the live table: the column list, types and every check constraint accept all 69,943 rows, the sha256 of each slice equals `MANIFEST.txt`, and the row count, id sum, population sum and coordinate sums computed from the files equal the numbers in `verify.sql`. To resume after an interruption: slices are 3,000 rows each and ids are unique across files, so `select count(*) from public.places;` equal to 3000 x k means exactly the first k slices are loaded (the last slice brings it to 69943). To copy a slice without opening it, type `! pbcopy < supabase/import/out/places-part-001.sql` in the Claude terminal (copies to the clipboard only), then paste in the SQL editor.

Everything below is done by hand in the Supabase SQL editor of the **project-arcade** project (check the project name top-left; never huarencars). The generated files are already in `supabase/import/out/` on this computer (git-ignored, never committed).

1. **Behaviour test, first time.** Open `supabase/tests/behavior-test.sql`, paste all of it, Run. It ends in a red error that is the report (see `supabase/tests/README.md`). With 10 not applied yet, the places part prints one `INFO` line. All other lines must be `ok`. Then run the cleanup check from that README.
2. **Apply `supabase/10-places.sql`.** Paste all of it, Run. It is one transaction with a self-check at the end: either everything applies or nothing does. It creates an empty `places` table.
3. **Load the slices.** For `places-part-001.sql` up to `places-part-024.sql` in `supabase/import/out/`, one at a time and in order: open the file, copy all of it, paste into a new query, Run, wait for "Success". There are 24 slices of at most 3,000 places (270-310 KB each; the last one is 95 KB). Keep a note of the last slice that succeeded.
4. **Verify.** Paste `supabase/import/out/verify.sql`, Run. The first result row must show `all_match = true`, `bad_scale = 0`, and `rows = 69943`. The second result lists the five largest places (Shanghai, Chongqing, Chengdu, Beijing, Guangzhou); they must match `MANIFEST.txt`. If `all_match` is false, stop and send the numbers to the database session.
5. **Behaviour test, second time.** Run `behavior-test.sql` again. Now the places part runs: there are now about 25 extra lines about places (coordinate checks, "can read places", "cannot write places", `search_places`, `place_item_counts`). No line may start with `FAIL`, and the `INFO 10-places not applied` line must be gone. Run the cleanup check again.

**If a slice fails midway:** nothing from that slice is kept (each file is one statement, which is atomic), and nothing already loaded is harmed. Every slice is an upsert (`insert ... on conflict (id) do update`), so any slice, or all of them, can be run again safely: running a slice twice gives the same result as once, and the order does not matter for correctness. Fix or retry the failed slice only; copy the error text to the database session if it fails twice. If the editor refuses or lags on a 300 KB paste, ask the database session to regenerate with smaller slices (`--rows-per-file 1500`; the generator is `build-places-sql.py`).

**Rollback:** only the data: `delete from public.places;` (listings keep their city text, their `place_id` turns NULL by itself). Whole feature: run `supabase/10-places-rollback.sql`.

## About the data

**GeoNames `cities5000`** (cities with at least 5,000 people plus administrative seats), licence **CC BY 4.0**, https://www.geonames.org/ . The site must show a credit line, for example "City data from GeoNames, licensed CC BY 4.0." (wording for the footer or About page is the copy session's job).

Measured on the 2026-10-24 dump (`cities5000.zip` sha256 `479086cc...1dc04`, full hashes in `out/MANIFEST.txt`):

| | |
|---|---|
| Places | 69,943 |
| Download | `cities5000.zip` 5.7 MB (15 MB unpacked), `admin1CodesASCII.txt` 0.15 MB |
| SQL slices | 24 files, 3,000 rows each (the last one 943 rows), 6.6 MB in total |
| Optional CSV | 1 file, 5.6 MB (`--format csv`), untested path |
| In the database | about 70,000 small rows, a few MB with indexes |

Columns loaded: `id` (the GeoNames id), `name`, `ascii_name`, `admin1_code`, `admin1_name` (readable region such as "Oregon", from `admin1CodesASCII.txt`; empty for about 50 places), `country_code`, `lat`, `lng` (rounded half-up to 2 decimals), `population`, `timezone`. Everything else in the dump is dropped.

## Safety properties of `build-places-sql.py`

- Offline: no network access, no environment variables, no `.env`, no database connection. Python standard library only. Run with `python3 -I` so nothing in the data folder can be imported as code.
- The zip is never extracted to disk; the one expected file is read in memory, and a zip with anything else in it is refused.
- Strict checks, stops at the first bad row instead of skipping: 19 columns, valid UTF-8, no control characters or backslashes in text, country code is two capital letters, coordinates in range, ids unique and below 2,000,000,000 (that range is reserved for the test place in the behaviour test).
- Refuses an input folder that holds anything besides the two downloads, an output folder that is not empty, and an output folder inside the repository that git does not ignore. `in/` and `out/` here are ignored by `supabase/import/.gitignore`.
- Upserts only; it never deletes. Places that vanish from a future dump stay (listings may point at them).

## Regenerating (only if needed)

```sh
cd <repo root>
rm -rf supabase/import/out                     # the output folder must be new or empty
mkdir -p supabase/import/in                    # holds ONLY the two downloads
curl -fLo supabase/import/in/cities5000.zip       https://download.geonames.org/export/dump/cities5000.zip
curl -fLo supabase/import/in/admin1CodesASCII.txt https://download.geonames.org/export/dump/admin1CodesASCII.txt
python3 -I supabase/import/build-places-sql.py --input supabase/import/in --out supabase/import/out --rows-per-file 3000
```

GeoNames updates the dump daily, so a fresh download can differ slightly from the one in `out/`; `verify.sql` always carries the numbers of the data it was generated with, so use the `verify.sql` from the same `out/` folder as the slices. A later update is safe the same way: existing ids are updated in place, nothing is deleted.
