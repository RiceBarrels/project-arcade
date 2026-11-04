import { buttonVariants } from "@/components/ui/button";

// Shared by the desktop header's server and client parts (a "use client"
// module can't export plain values to Server Components). Both are the shadcn
// outline button, so they follow the theme like every other button.
export const headerChip = buttonVariants({ variant: "outline" });
export const headerIcon = buttonVariants({ variant: "outline", size: "icon" });
