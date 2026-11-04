"use client";

import { CatalogueSearch } from "@/components/catalogue/search-box";

// Desktop header search: the catalogue search (components/catalogue/search-box.tsx),
// with its own id ("header-q"; the phone home band's is "home-q"). On the home
// page it shows the current search and keeps the category (a search opens
// the List tab); elsewhere it starts empty and searches every category.
export function HeaderSearch() {
  return <CatalogueSearch id="header-q" />;
}
