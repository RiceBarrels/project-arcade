/**
 * A BodyHeader's markup without its docking (components/body-header.tsx), for a last-seen copy: the
 * same layout (data-body-header), and nothing that registers with the phone top bar, so the copy and
 * the fresh page never both dock a title or a button. Its BodyHeaderTitle and BodyHeaderButton find no
 * header around them and stay plain.
 */
export function StaticBodyHeader({ className, ...props }: React.ComponentProps<"header">) {
  return <header data-slot="body-header" data-body-header="" className={className} {...props} />;
}
