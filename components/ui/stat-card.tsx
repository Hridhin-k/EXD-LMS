import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const valueColors = {
  default: "text-accent-container",
  casual: "text-tertiary",
  sick: "text-error",
  annual: "text-accent-container",
  warning: "text-amber-600",
} as const;

const barColors = {
  default: "bg-accent-container",
  casual: "bg-tertiary",
  sick: "bg-error",
  annual: "bg-accent-container",
  warning: "bg-amber-500",
} as const;

const iconColors = {
  default: "text-accent-container",
  casual: "text-tertiary",
  sick: "text-error",
  annual: "text-accent-container",
  warning: "text-amber-500",
} as const;

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  accent?: keyof typeof valueColors;
  progress?: number;
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "default",
  progress,
  className,
}: StatCardProps) {
  const pct = progress != null ? Math.min(100, Math.max(0, progress)) : null;

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border bg-surface-elevated p-5 micro-shadow hover-lift transition-premium hover:border-accent-container/20",
        className
      )}
    >
      {Icon && (
        <div className="pointer-events-none absolute right-3 top-3 opacity-10 transition-opacity group-hover:opacity-20">
          <Icon className={cn("h-16 w-16", iconColors[accent])} />
        </div>
      )}
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span
          className={cn(
            "text-3xl font-semibold tracking-tight",
            valueColors[accent]
          )}
        >
          {value}
        </span>
        {hint && (
          <span className="text-sm text-muted-foreground">{hint}</span>
        )}
      </div>
      {pct != null && (
        <div className="mt-4 h-1.5 w-full rounded-full bg-surface-muted">
          <div
            className={cn("h-1.5 rounded-full transition-all duration-700 ease-out", barColors[accent])}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}
