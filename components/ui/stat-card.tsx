import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const valueColors = {
  default: "text-accent-container",
  casual: "text-tertiary",
  sick: "text-error",
  annual: "text-accent-container",
  warning: "text-warning",
  success: "text-tertiary",
  info: "text-info",
  rose: "text-error",
} as const;

const barColors = {
  default: "bg-accent-container",
  casual: "bg-tertiary",
  sick: "bg-error",
  annual: "bg-accent-container",
  warning: "bg-warning",
  success: "bg-tertiary",
  info: "bg-info",
  rose: "bg-error",
} as const;

const iconColors = {
  default: "text-accent-container",
  casual: "text-tertiary",
  sick: "text-error",
  annual: "text-accent-container",
  warning: "text-warning",
  success: "text-tertiary",
  info: "text-info",
  rose: "text-error",
} as const;

const surfaceTints = {
  default: "surface-tint-accent border-accent-container/12",
  casual: "surface-tint-success border-success/12",
  sick: "surface-tint-rose border-error/10",
  annual: "surface-tint-info border-info/12",
  warning: "surface-tint-warning border-warning/12",
  success: "surface-tint-success border-success/12",
  info: "surface-tint-info border-info/12",
  rose: "surface-tint-rose border-error/10",
} as const;

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  subtext?: string;
  icon?: LucideIcon;
  accent?: keyof typeof valueColors;
  progress?: number;
  progressLabel?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  subtext,
  icon: Icon,
  accent = "default",
  progress,
  progressLabel,
  className,
}: StatCardProps) {
  const pct = progress != null ? Math.min(100, Math.max(0, progress)) : null;

  return (
    <div
      className={cn(
        "cinematic-panel cinematic-panel-interactive group relative overflow-hidden rounded-xl border p-5",
        surfaceTints[accent],
        className
      )}
    >
      {Icon && (
        <div className="pointer-events-none absolute right-3 top-3 opacity-[0.12] transition-opacity group-hover:opacity-[0.22]">
          <Icon className={cn("h-16 w-16", iconColors[accent])} />
        </div>
      )}
      <p className="cinematic-section-title">{label}</p>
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
      {subtext && (
        <p className="mt-1 text-sm text-muted">{subtext}</p>
      )}
      {pct != null && (
        <div className="mt-4">
          <div className="h-2 w-full rounded-full bg-surface-muted/80">
            <div
              className={cn(
                "h-2 rounded-full transition-all duration-700 ease-out",
                barColors[accent]
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
          {progressLabel && (
            <p className="mt-1.5 text-xs text-muted-foreground">{progressLabel}</p>
          )}
        </div>
      )}
    </div>
  );
}
