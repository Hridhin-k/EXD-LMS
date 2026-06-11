import { format, parseISO } from "date-fns";
import type { LateArrival } from "@/lib/types/database";
import { getDailyLateOffsetTrend } from "@/lib/utils/late-stats";
import { cn } from "@/lib/utils/cn";

interface LateArrivalTrendChartProps {
  arrivals: LateArrival[];
}

export function LateArrivalTrendChart({ arrivals }: LateArrivalTrendChartProps) {
  const trend = getDailyLateOffsetTrend(arrivals, 30);
  const maxOffset = Math.max(...trend.map((d) => d.offsetMinutes), 1);
  const firstLabel = trend[0]?.date;
  const midLabel = trend[Math.floor(trend.length / 2)]?.date;
  const lastLabel = trend[trend.length - 1]?.date;

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-surface-elevated p-6 micro-shadow">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">30-Day Arrival Trend</h3>
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <span className="h-3 w-3 rounded-full bg-accent-container" />
          Late Offset
        </span>
      </div>

      {arrivals.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-sm text-muted">
          Log late arrivals to see your trend over time.
        </div>
      ) : (
        <>
          <div className="flex h-[200px] items-end justify-between gap-0.5 px-1">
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
                      "w-full rounded-t-sm transition-colors",
                      day.hasEntry
                        ? "bg-accent-container/40 group-hover:bg-accent-container"
                        : "bg-accent-container/10"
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
