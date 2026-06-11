import type { LateArrival } from "@/lib/types/database";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate, formatTime, lateStatusLabel } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface LateLogsActivityProps {
  arrivals: LateArrival[];
}

function statusChipClass(status: LateArrival["status"]) {
  if (status === "acknowledged") {
    return "bg-emerald-50 text-tertiary";
  }
  return "bg-accent-container/10 text-accent-container";
}

export function LateLogsActivity({ arrivals }: LateLogsActivityProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-elevated micro-shadow">
      <div className="flex items-center justify-between border-b border-border bg-surface-muted px-5 py-4">
        <h3 className="text-base font-semibold text-foreground">Recent Activity</h3>
      </div>

      {arrivals.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No late arrivals logged"
            description="When you report a late arrival, it will show up here."
          />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Arrival Time</th>
                  <th className="px-5 py-3 font-medium">Reason</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {arrivals.map((arrival) => (
                  <tr
                    key={arrival.id}
                    className="border-b border-border-subtle transition-colors last:border-b-0 hover:bg-surface-muted/50"
                  >
                    <td className="px-5 py-4 font-medium text-foreground">
                      {formatDate(arrival.date)}
                    </td>
                    <td className="px-5 py-4 font-medium text-error">
                      {formatTime(arrival.arrival_time)}
                    </td>
                    <td className="max-w-xs px-5 py-4 text-muted">{arrival.reason}</td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-medium",
                          statusChipClass(arrival.status)
                        )}
                      >
                        {lateStatusLabel(arrival.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-border bg-surface-muted px-5 py-4">
            <p className="text-xs font-medium text-muted-foreground">
              Showing {arrivals.length} entr{arrivals.length !== 1 ? "ies" : "y"}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
