import { AlarmClock, Clock, TrendingDown, TrendingUp } from "lucide-react";
import type { LateArrival } from "@/lib/types/database";
import {
  averageArrivalTimeLabel,
  monthOverMonthArrivalImprovement,
  monthOverMonthLateChange,
} from "@/lib/utils/late-stats";
import { cn } from "@/lib/utils/cn";

interface LateLogsMetricsProps {
  arrivals: LateArrival[];
}

export function LateLogsMetrics({ arrivals }: LateLogsMetricsProps) {
  const total = arrivals.length;
  const { delta } = monthOverMonthLateChange(arrivals);
  const avgTime = averageArrivalTimeLabel(arrivals);
  const improvement = monthOverMonthArrivalImprovement(arrivals);

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-col justify-between rounded-xl border border-border bg-surface-elevated p-6 micro-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Total Late Entries
          </span>
          <div className="rounded-lg bg-accent-container/10 p-2 text-accent-container">
            <AlarmClock className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-4xl font-semibold tracking-tight text-foreground">
            {total.toString().padStart(2, "0")}
          </p>
          {total > 0 && (
            <div
              className={cn(
                "mt-1 flex items-center gap-1 text-xs font-medium",
                delta > 0 ? "text-error" : delta < 0 ? "text-tertiary" : "text-muted"
              )}
            >
              {delta > 0 ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : delta < 0 ? (
                <TrendingDown className="h-3.5 w-3.5" />
              ) : null}
              <span>
                {delta === 0
                  ? "No change from last month"
                  : delta > 0
                    ? `+${delta} from last month`
                    : `${delta} from last month`}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-xl border border-border bg-surface-elevated p-6 micro-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Avg. Arrival Time
          </span>
          <div className="rounded-lg bg-accent-container/10 p-2 text-accent-container">
            <Clock className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          {avgTime ? (
            <>
              <p className="text-4xl font-semibold tracking-tight text-foreground">
                {avgTime.replace(/ (AM|PM)$/, "")}
                <span className="ml-1 text-base font-normal text-muted">
                  {avgTime.match(/(AM|PM)$/)?.[0]}
                </span>
              </p>
              {improvement != null && improvement !== 0 && (
                <div
                  className={cn(
                    "mt-1 flex items-center gap-1 text-xs font-medium",
                    improvement > 0 ? "text-tertiary" : "text-error"
                  )}
                >
                  {improvement > 0 ? (
                    <TrendingDown className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingUp className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {improvement > 0
                      ? `Improved by ${improvement} min${improvement !== 1 ? "s" : ""}`
                      : `Up by ${Math.abs(improvement)} min${Math.abs(improvement) !== 1 ? "s" : ""}`}
                  </span>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted">No arrivals logged yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
