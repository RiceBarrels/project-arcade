import type { SVGProps } from "react";

export type IllustrationProps = Omit<SVGProps<SVGSVGElement>, "viewBox" | "children"> & {
  /** Pass a title only when the picture carries meaning; otherwise it's decorative (aria-hidden). */
  title?: string;
};

// Shared frame for every illustration: 200x150 canvas, outlines and flat fills
// from the theme tokens (stroke/fill-foreground, fill-chart-1..5, fill-background,
// fill-muted). theme-light (app/globals.css) gives the drawing the light theme's
// tokens in dark mode too: our own illustrations always use the light colours
// (user rule). The drawings must not use dark: variants, which would still fire inside.
// In dark mode the frame also brings its own light backdrop (the light card
// colour, which is what the drawings sit on in light mode, and a radius near the
// card's inner one), so the picture looks as it does in light mode while the
// card and text around it stay dark (user decision 2026-11-01). Not inside a
// container that is already light-scoped (CategoryArtwork's tile, the onboarding
// frame): that container is the light area. Light mode is unchanged.
const DARK_BACKDROP =
  "[&:is(.dark_*):not(.theme-light_*)]:rounded-md [&:is(.dark_*):not(.theme-light_*)]:bg-card";

export function Illustration({
  title,
  className,
  children,
  ...props
}: IllustrationProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 200 150"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`theme-light stroke-foreground ${DARK_BACKDROP} ${className ?? ""}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      {...props}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}
