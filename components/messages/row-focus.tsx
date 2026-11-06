"use client";

import { createContext, useContext } from "react";

// The chat log is one Tab stop (plan 4.7, review S5): only its active row
// (the newest, or the last one focused) can be tabbed into. Everything that
// can take focus inside a row (a name link, a card's buttons and tools, the
// message toolbar) asks here for its tabIndex: -1 in any other row, so Tab
// goes from the active row straight on to the composer. Outside a log (the
// open-loans strip, a dialog) the default is a normal Tab stop.

const RowActive = createContext(true);
export const RowActiveProvider = RowActive.Provider;

/** The tabIndex for a control inside a log row: undefined (normal) in the active row, -1 elsewhere. */
export function useRowTabIndex(): -1 | undefined {
  return useContext(RowActive) ? undefined : -1;
}
