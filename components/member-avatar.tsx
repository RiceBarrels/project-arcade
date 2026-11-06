import { User } from "lucide-react";
import { cn } from "cn";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const ICON = { sm: "size-3.5", default: "size-4", lg: "size-5", xl: "size-10" } as const;

/**
 * A member's picture: for now always the person icon. Pictures aren't shown
 * yet (plan D20): one served from another server would tell it when, and
 * from where, someone looked at a chat. Decorative: the name is always shown
 * beside it. `xl` is the profile pages' size; `tone` the fill behind the icon.
 */
export function MemberAvatar({
  size = "default",
  tone = "muted",
  className,
}: {
  size?: keyof typeof ICON;
  tone?: "muted" | "secondary";
  className?: string;
}) {
  return (
    <Avatar aria-hidden size={size === "xl" ? "default" : size} className={cn(size === "xl" && "size-20", className)}>
      <AvatarFallback className={cn(tone === "secondary" && "bg-secondary text-secondary-foreground")}>
        <User className={ICON[size]} />
      </AvatarFallback>
    </Avatar>
  );
}
