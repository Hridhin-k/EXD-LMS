import type { LateArrival } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PanelCard } from "@/components/employee/panel-card";
import { formatDate, formatTime, lateStatusLabel } from "@/lib/utils/format";

interface LateArrivalListProps {
  arrivals: LateArrival[];
  title?: string;
}

export function LateArrivalList({
  arrivals,
  title = "Late Arrival History",
}: LateArrivalListProps) {
  return (
    <PanelCard title={title} bodyClassName="p-0">
      {arrivals.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No late arrivals logged"
            description="When you report a late arrival, it will show up here."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Date
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Arrival
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Reason
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {arrivals.map((arrival) => (
                <tr
                  key={arrival.id}
                  className="transition-colors hover:bg-surface-muted/50"
                >
                  <td className="px-5 py-4 font-medium text-foreground">
                    {formatDate(arrival.date)}
                  </td>
                  <td className="px-5 py-4 text-muted">
                    {formatTime(arrival.arrival_time)}
                  </td>
                  <td className="max-w-xs truncate px-5 py-4 text-muted italic">
                    {arrival.reason}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={arrival.status}>
                      {lateStatusLabel(arrival.status)}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PanelCard>
  );
}
