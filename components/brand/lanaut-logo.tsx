import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

// The Lanaut logo: the owner's "Låna ut" drawing (2026-12-25, approved as redrawn), as paths on its own 1028x514
// grid (docs/svg-sources.md). Our own SVG, so it keeps the light theme's colours in dark mode too: theme-light on
// the root (app/globals.css, CLAUDE.md). The block is --primary, the letters and the bar --secondary; no other
// colour, no shadow. Size it by height (h-9 w-auto): the width follows the 2:1 viewBox, so it is known before any
// font arrives. Its accessible name is the site's name (one word, "Lanaut"), also inside a link.
export function LanautLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1028 514" role="img" aria-label={SITE_NAME} className={cn("theme-light shrink-0", className)}>
      <path className="fill-primary" d="M123.4 0H774.3C909.5 0 1028 113.6 1028 255.9V388.4C1028 458.9 964.3 514 904.6 514H253.7C118.5 514 0 400.4 0 258.1V125.6C0 55.1 63.7 0 123.4 0Z" />
      <path className="fill-secondary" fillRule="evenodd" d="M197 103.2V326H211.4C211.4 320.3 213.7 269 242 269H257V337.2H192.7C172.5 337.2 152.7 317.1 152.7 297.5V145Q152.7 135.5 161.1 127L184.7 103.2ZM375.5 96.3V171.7H322.9C304.7 171.7 287.1 153.8 287.1 136V132C287.1 113.8 304.9 96.3 323.4 96.3ZM369.3 134H317.8A12.5 12.5 0 0 0 305.2 146.6A12.5 12.5 0 0 0 317.8 159.1H369.3ZM375.5 187.3V337.2H316.7C290.3 337.2 275.7 310.2 275.7 264V261.2C275.7 217.7 289.4 187.3 314.5 187.3ZM320.5 202.3V322.2H340.2Q332.1 309 332.1 278V202.3ZM395.9 187.3H460.2C483.7 187.3 495.8 207.5 495.8 247.9V337.2H452.3V202.3H439.5V337.2H395.9ZM616.1 187.3V337.2H556.5C531.4 337.2 516.2 310 516.2 264.2V261.2C516.2 217.5 530.6 187.3 554.5 187.3ZM561.1 202.3V322.2H580.6Q572.8 308 572.8 280V202.3ZM660.7 187.3H704V322.2H716.9V187.3H760.5V337.2H695.7C673.1 337.2 660.7 318 660.7 278.1ZM825.9 147.5V337.2H818.9C793.9 337.2 780.9 314.6 780.9 271.8V196.7Q780.9 188.2 786.6 181.2L814 147.5ZM837.2 187.3H874.8V236.7H837.2ZM837.2 274.5H880.8V289.1C880.8 321.3 868.7 337.2 846 337.2H837.2ZM875.3 377.5V409.7H313.2A16.1 16.1 0 0 1 297.1 393.6A16.1 16.1 0 0 1 313.2 377.5ZM836 393.5H421A5.3 5.3 0 0 0 415.7 398.9A5.3 5.3 0 0 0 421 404.2H836Z" />
    </svg>
  );
}
