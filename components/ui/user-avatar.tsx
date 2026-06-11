import Image from "next/image";
import { cn } from "@/lib/utils/cn";

const SIZES = {
  sm: "h-10 w-10 text-xs",
  md: "h-16 w-16 text-sm",
  lg: "h-24 w-24 text-2xl",
} as const;

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
  ringClassName?: string;
}

export function UserAvatar({
  name,
  avatarUrl,
  size = "md",
  className,
  ringClassName,
}: UserAvatarProps) {
  const dim = size === "sm" ? 40 : size === "md" ? 64 : 96;

  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt=""
        width={dim}
        height={dim}
        unoptimized
        className={cn(
          "shrink-0 rounded-full object-cover",
          SIZES[size],
          ringClassName,
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-accent-muted font-bold text-accent-container",
        SIZES[size],
        ringClassName,
        className
      )}
      aria-hidden
    >
      {initials(name)}
    </div>
  );
}
