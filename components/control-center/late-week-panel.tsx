import { ExportReportButton } from "@/components/reports/export-report-button";
import type { WeeklyLateStat } from "@/lib/utils/late-stats";
import { cn } from "@/lib/utils/cn";

interface LateWeekPanelProps {
  stats: WeeklyLateStat[];
  teamSize: number;
}

function barColor(pct: number) {
  if (pct >= 15) return "bg-error";
  if (pct >= 8) return "bg-amber-500";
  return "bg-accent-container";
}

export function LateWeekPanel({ stats, teamSize }: LateWeekPanelProps) {
  return (
    <div className="rounded-xl border border-border bg-surface-elevated p-6 micro-shadow">
      <h2 className="text-base font-semibold text-foreground">
        Late arrivals this week
      </h2>
      <p className="mt-1 text-xs text-muted">
        Bar width = % of active staff with a late log that day
      </p>
      <div className="mt-5 space-y-4">
        {stats.map((day) => (
          <div key={day.label} className="flex items-center justify-between gap-3">
            <span className="w-24 shrink-0 text-xs font-medium text-muted-foreground">
              {day.label}
            </span>
            <div className="mx-2 h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
              <div
                className={cn("h-full rounded-full transition-all", barColor(day.pct))}
                style={{ width: `${Math.max(day.pct, day.count > 0 ? 4 : 0)}%` }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-xs font-bold text-foreground">
              {day.count}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-6 border-t border-border-subtle pt-5">
        <p className="mb-4 text-sm text-muted-foreground">
          Active staff: <span className="font-semibold text-foreground">{teamSize}</span>
          {" "}
          (employees & interns)
        </p>
        <ExportReportButton
          label="Download Analytics Report"
          className="w-full"
          variant="secondary"
          size="md"
        />
      </div>
    </div>
  );
}
