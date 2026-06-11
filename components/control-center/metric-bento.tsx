import {
  CalendarOff,
  Clock,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface BentoMetric {
  label: string;
  value: string | number;
  hint?: string;
  hintTone?: "default" | "positive" | "negative";
  icon: LucideIcon;
  iconClassName?: string;
  iconBgClassName?: string;
  wide?: boolean;
}

interface MetricBentoProps {
  metrics: BentoMetric[];
}

const hintToneClass = {
  default: "text-muted-foreground",
  positive: "text-tertiary",
  negative: "text-error",
};

export function MetricBento({ metrics }: MetricBentoProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-6">
      {metrics.map((m) => {
        const Icon = m.icon;
        return (
          <div
            key={m.label}
            className={cn(
              "flex h-40 flex-col justify-between rounded-xl border border-border bg-surface-elevated p-5 micro-shadow",
              m.wide && "relative overflow-hidden md:col-span-2"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {m.label}
              </span>
              <span
                className={cn(
                  "rounded-lg p-2",
                  m.iconBgClassName ?? "bg-accent-muted/50"
                )}
              >
                <Icon
                  className={cn("h-5 w-5", m.iconClassName ?? "text-accent-container")}
                />
              </span>
            </div>
            <div>
              <p className="text-3xl font-semibold tracking-tight text-foreground">
                {m.value}
              </p>
              {m.hint && (
                <p
                  className={cn(
                    "mt-1 flex items-center gap-1 text-xs font-medium",
                    hintToneClass[m.hintTone ?? "default"]
                  )}
                >
                  {m.hintTone === "positive" && (
                    <TrendingUp className="h-3.5 w-3.5" />
                  )}
                  {m.hint}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export const bentoIcons = { CalendarOff, Clock, TrendingUp };
