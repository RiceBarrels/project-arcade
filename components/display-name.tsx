/**
 * A display name as a heading shows it: a line may break after each "_" first
 * (rice_ / barrels), and anywhere when a part is still too long for the line
 * (the heading's break-words). The text itself is unchanged. A function
 * returning strings and <wbr>, not a component: BodyHeaderTitle reads the
 * text of its children for the docked title's name (body-header.tsx, textOf),
 * and it can't see inside a component.
 */
export function displayName(name: string) {
  return name.split("_").flatMap((part, i) => (i === 0 ? [part] : ["_", <wbr key={i} />, part]));
}
