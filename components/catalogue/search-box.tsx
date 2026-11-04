"use client";

import { Suspense, useLayoutEffect, useRef } from "react";
import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useT } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { formatBbox } from "@/lib/location";
import { paramsFromSearch, type CatalogueParams } from "./params";

// The catalogue search: the phone home band (id "home-q") and the desktop
// header ("header-q"). A GET form to the home page, where the results show
// in place of the shelves (next/form: a client navigation, or a plain form
// submit without JavaScript; the words stay in the URL).
// On the home page it shows the current words, and a new search keeps the
// List or Map view, the category, Free or Ready to borrow and the map area
// (the map follows the search too). Elsewhere it starts empty and searches
// every category.
// The form is never re-created for new words (focus stays where it was after
// a search; the count line is read out, results-heading.tsx). The field takes
// the URL's words when they change (a chip, Back), unless it has focus and
// holds words the user typed since: those are never overwritten.

export function CatalogueSearch({ id }: { id: string }) {
  return (
    <Suspense fallback={<SearchBox id={id} q="" />}>
      <CurrentSearch id={id} />
    </Suspense>
  );
}

function CurrentSearch({ id }: { id: string }) {
  const t = useT();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = pathname === localePath("/", t.locale) ? paramsFromSearch(params) : null;
  return <SearchBox id={id} q={current?.q ?? ""} current={current} />;
}

function SearchBox({ id, q, current }: { id: string; q: string; current?: CatalogueParams | null }) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const synced = useRef(q);
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    const edited = document.activeElement === el && el.value !== synced.current && el.value !== q;
    if (!edited) el.value = q;
    synced.current = q;
  }, [q]);
  return (
    <Form action={localePath("/", t.locale)} role="search">
      <label htmlFor={id} className="sr-only">
        {t("Search gear")}
      </label>
      <InputGroup>
        <InputGroupInput
          ref={input}
          id={id}
          name="q"
          type="search"
          enterKeyHint="search"
          defaultValue={q}
          placeholder={t("Search tents, cameras, games…")}
        />
        <InputGroupAddon align="inline-end">
          {/* "sm": the button's own 44px height (the icon sizes shrink it to 24-32px). */}
          <InputGroupButton type="submit" size="sm" aria-label={t("Search")}>
            <Search aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {current?.category && <input type="hidden" name="category" value={current.category} />}
      {current?.free && <input type="hidden" name="free" value="1" />}
      {current?.ready && <input type="hidden" name="ready" value="1" />}
      {current?.bbox && <input type="hidden" name="bbox" value={formatBbox(current.bbox)} />}
      {current?.view === "map" && <input type="hidden" name="view" value="map" />}
    </Form>
  );
}
