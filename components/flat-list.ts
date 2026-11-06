/**
 * Flat lists (owner, 2026-11-05: borderless, as few cards as possible): rows
 * sit on the page itself, with no container and no dividers; the icon, the
 * two lines of text and the spacing carry each row. A row lights up when
 * pressed or hovered (press-row, globals.css) and shows the focus ring inside
 * its own rounded shape. The list is pulled out by the row's padding, so the
 * text lines up with the rest of the page. Used by the Me page's rows, the
 * Language page and the Appearance page.
 */
export const FLAT_LIST = "-mx-2";

export const FLAT_ROW =
  "press-row flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-2 text-start outline-none hover:bg-muted focus-visible:inset-ring-2 focus-visible:inset-ring-ring";
