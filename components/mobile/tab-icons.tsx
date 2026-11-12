import { cn } from "cn";
import type { TabKey } from "@/lib/nav";

/*
 * The phone tab bar's own icons (components/mobile/bottom-nav.tsx), and Me's
 * on its round button in the top bar (components/mobile/top-bar.tsx), drawn
 * for this project (docs/svg-sources.md) in Lucide's line style, a 24 grid
 * with 2px round strokes, so they sit with the Lucide icons used everywhere
 * else. Owner exception to the SVG rule (CLAUDE.md): they follow the current
 * theme (currentColor), like the rest of the bars.
 *
 * Selected (`on`), one part fills: the house's window lights up, the box on
 * the hand, the person's head. Messages keeps its dots. Each icon plays its
 * own short animation once when its tab (or Me's button) is tapped (`pop`;
 * globals.css, Bottom nav): the light comes on, the box is held up, the
 * bubble pops up from its tail with its dots one by one, the person gives a
 * little hop. The moving parts are marked data-part. Decorative: the tab's
 * label (Me: its button's name) names it.
 */

type IconProps = { on: boolean; pop: boolean; className?: string };

function TabSvg({ name, on, pop, className, children }: IconProps & { name: TabKey | "me"; children: React.ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-tab-icon={name}
      data-on={on || undefined}
      data-pop={pop || undefined}
      className={cn("size-5 shrink-0", className)}
    >
      {children}
    </svg>
  );
}

function HomeIcon(props: IconProps) {
  return (
    <TabSvg name="home" {...props}>
      <path d="M3.5 10 12 3.5 20.5 10" />
      <path d="M5.5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5" />
      {/* The window: lit when selected. */}
      <rect data-part="light" data-fill="" x="9.5" y="11.5" width="5" height="5" rx="1" />
    </TabSvg>
  );
}

function LendingIcon(props: IconProps) {
  return (
    <TabSvg name="lending" {...props}>
      {/* A box held out on an open hand. */}
      <g data-part="box">
        <rect data-fill="" x="8" y="3" width="8" height="7" rx="1.5" />
        <path d="M12 3v2.5" />
      </g>
      <path d="M2.5 14.5h2.2c.9 0 1.7.3 2.4.8l1.3 1h4.1a1.5 1.5 0 0 1 0 3H10" />
      <path d="M5 21l1.6-1.2c.4-.3.9-.5 1.4-.5h5.9c.8 0 1.6-.3 2.2-.9l4-3.8a1.4 1.4 0 0 0-1.9-2.1l-3.3 2.9" />
    </TabSvg>
  );
}

function MessagesIcon(props: IconProps) {
  return (
    <TabSvg name="messages" {...props}>
      <g data-part="bubble">
        <path d="M5.5 4h13A2.5 2.5 0 0 1 21 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V17h-1A2.5 2.5 0 0 1 3 14.5v-8A2.5 2.5 0 0 1 5.5 4Z" />
        {[8, 12, 16].map((cx, i) => (
          <circle key={cx} data-part="dot" style={{ "--dot": i } as React.CSSProperties} cx={cx} cy="10.5" r="1.2" fill="currentColor" stroke="none" />
        ))}
      </g>
    </TabSvg>
  );
}

/** Me: on the top bar's round button (top-bar.tsx), no longer a tab. */
export function MeIcon(props: IconProps) {
  return (
    <TabSvg name="me" {...props}>
      <circle data-part="head" data-fill="" cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </TabSvg>
  );
}

export const TAB_ICONS: Record<TabKey, (props: IconProps) => React.ReactNode> = {
  home: HomeIcon,
  lending: LendingIcon,
  messages: MessagesIcon,
};
