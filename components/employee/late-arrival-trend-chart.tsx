import { format, parseISO } from "date-fns";
import type { LateArrival } from "@/lib/types/database";
import { lateOffsetBarClass } from "@/lib/utils/chart-colors";
import { getDailyLateOffsetTrend } from "@/lib/utils/late-stats";
import { cn } from "@/lib/utils/cn";

interface LateArrivalTrendChartProps {
  arrivals: LateArrival[];
}

const LEGEND = [
  { color: "bg-tertiary/50", label: "≤15 min" },
  { color: "bg-warning/50", label: "16–30 min" },
  { color: "bg-error/40", label: ">30 min" },
] as const;

export function LateArrivalTrendChart({ arrivals }: LateArrivalTrendChartProps) {
  const trend = getDailyLateOffsetTrend(arrivals, 30);
  const maxOffset = Math.max(...trend.map((d) => d.offsetMinutes), 1);
  const firstLabel = trend[0]?.date;
  const midLabel = trend[Math.floor(trend.length / 2)]?.date;
  const lastLabel = trend[trend.length - 1]?.date;

  return (
    <div className="app-card surface-tint-info card-accent-top accent-bar-info flex h-full flex-col overflow-hidden rounded-2xl border border-info/12 p-5 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-foreground">
          30-Day Arrival Trend
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          {LEGEND.map((item) => (
            <span
              key={item.label}
              className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
            >
              <span className={cn("h-2.5 w-2.5 rounded-full", item.color)} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {arrivals.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-sm text-muted">
          Log late arrivals to see your trend over time.
        </div>
      ) : (
        <>
          <div className="flex h-[200px] items-end justify-between gap-0.5 rounded-lg bg-info-muted/25 px-2 py-2">
            {trend.map((day) => {
              const heightPct = day.hasEntry
                ? Math.max(15, Math.round((day.offsetMinutes / maxOffset) * 100))
                : 6;
              return (
                <div
                  key={day.date}
                  className="group flex h-full w-full flex-col justify-end"
                  title={
                    day.hasEntry
                      ? `${format(parseISO(day.date), "MMM d")}: ${day.offsetMinutes} min late`
                      : format(parseISO(day.date), "MMM d")
                  }
                >
                  <div
                    className={cn(
                      "w-full rounded-t-sm transition-colors duration-300",
                      day.hasEntry
                        ? lateOffsetBarClass(day.offsetMinutes)
                        : "bg-accent-container/8"
                    )}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex justify-between border-t border-border-subtle pt-3 text-xs font-medium text-muted-foreground">
            <span>{firstLabel ? format(parseISO(firstLabel), "d MMM") : ""}</span>
            <span>{midLabel ? format(parseISO(midLabel), "d MMM") : ""}</span>
            <span>{lastLabel ? format(parseISO(lastLabel), "d MMM") : ""}</span>
          </div>
        </>
      )}
    </div>
  );
}
