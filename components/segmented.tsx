/**
 * Segmented control styling, like iOS's: equal segments in a muted track,
 * 44px tall (the segments themselves, so each is a full touch target), the
 * selected one marked by a thumb under it that slides to the chosen segment
 * (motion in globals.css, Segmented control). Left and right follow the
 * page's direction.
 *
 * On shadcn Tabs (Home's List / Map): SEGMENTED_TRACK on the TabsList,
 * SEGMENTED_TAB on each TabsTrigger, a SegmentedThumb as the list's first
 * child. A ToggleGroup (a sort, say) takes the same track and thumb; its
 * items drop their own "on" background the way SEGMENTED_TAB drops the
 * tab's selected one.
 */
export const SEGMENTED_TRACK =
  "relative grid h-11 w-full grid-flow-col auto-cols-fr rounded-lg bg-muted p-0 text-muted-foreground group-data-horizontal/tabs:h-11";

/**
 * A tab as a segment: the full track height, no selected background of its own (the thumb is). Unselected
 * labels in the text colour, not the registry's 60% or muted one: those are 3.5 and 4.3 to 1 on the muted
 * track in light mode, under the 4.5 text needs (dark mode's muted text passes and stays). The thumb marks
 * the chosen one.
 */
export const SEGMENTED_TAB =
  "h-full px-4 text-base text-foreground data-active:bg-transparent group-data-[variant=default]/tabs-list:data-active:shadow-none dark:data-active:border-transparent dark:data-active:bg-transparent";

/**
 * A ToggleGroupItem as a segment (with SEGMENTED_TRACK on the ToggleGroup):
 * the full track height, above the thumb, and none of the toggle's own "on"
 * or hover background (the thumb is the selection; the track is already muted).
 */
export const SEGMENTED_ITEM =
  "relative h-full min-w-0 px-4 text-base whitespace-normal text-foreground dark:text-muted-foreground hover:bg-transparent aria-pressed:bg-transparent aria-checked:bg-transparent data-[state=on]:bg-transparent data-[state=on]:text-foreground dark:data-[state=on]:text-foreground";

/**
 * The selected segment's background, one piece that slides between them:
 * the registry's selected-tab look (background and shadow; in dark mode its
 * input border and fill). `moved` turns the slide on once someone has made a
 * choice, so a selection made on load is shown in place. Decoration only:
 * the tabs or items carry the state.
 */
export function SegmentedThumb({ count, index, moved }: { count: number; index: number; moved: boolean }) {
  return (
    <span
      aria-hidden
      data-slot="segmented-thumb"
      data-moved={moved || undefined}
      style={{ "--segments": count, "--segment": index } as React.CSSProperties}
      className="pointer-events-none absolute inset-y-1 start-1 w-[calc(100%/var(--segments)-var(--spacing)*2)] translate-x-[calc(var(--segment)*(100%+var(--spacing)*2))] rounded-md bg-background shadow-sm rtl:-translate-x-[calc(var(--segment)*(100%+var(--spacing)*2))] dark:border dark:border-input dark:bg-input/30"
    />
  );
}
