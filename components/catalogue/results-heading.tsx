"use client";

import { useEffect } from "react";
import { useResultsStatus } from "./catalogue-tabs";

/**
 * The results' count line: the section's heading, and read out through the
 * page's status line whenever it changes (catalogue-tabs.tsx), cleared when
 * the results go (the shelves come back). tabIndex -1: focus can be moved
 * here when the control that had it disappears (a city link in the Map tab).
 */
export function ResultsHeading({ text }: { text: string }) {
  const announce = useResultsStatus();
  useEffect(() => {
    announce(text);
  }, [announce, text]);
  useEffect(() => () => announce(""), [announce]);
  return (
    <h2 id="results-count" tabIndex={-1} className="text-sm font-medium">
      {text}
    </h2>
  );
}
