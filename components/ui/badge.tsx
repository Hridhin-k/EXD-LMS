import { cn } from "@/lib/utils/cn";

const variants = {
  default: "bg-surface-muted text-muted ring-1 ring-border",
  pending: "bg-warning-muted text-warning ring-1 ring-warning/25",
  approved: "bg-success-muted text-success ring-1 ring-success/25",
  rejected: "bg-error-muted text-error ring-1 ring-error/25",
  reported: "bg-warning-muted text-warning ring-1 ring-warning/25",
  acknowledged:
    "bg-accent-muted text-accent-container ring-1 ring-accent-container/25",
} as const;

interface BadgeProps {
  children: React.ReactNode;
  variant?: keyof typeof variants;
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
