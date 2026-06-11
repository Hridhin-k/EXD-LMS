import type { LateArrival } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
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
    <Card title={title}>
      <CardBody className="p-0">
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
                <tr className="border-b border-stone-100 text-xs font-medium uppercase tracking-wide text-stone-400">
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Arrival</th>
                  <th className="px-6 py-3">Reason</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {arrivals.map((arrival) => (
                  <tr key={arrival.id} className="hover:bg-stone-50/80">
                    <td className="px-6 py-4 font-medium text-stone-900">
                      {formatDate(arrival.date)}
                    </td>
                    <td className="px-6 py-4 text-stone-600">
                      {formatTime(arrival.arrival_time)}
                    </td>
                    <td className="max-w-xs truncate px-6 py-4 text-stone-600">
                      {arrival.reason}
                    </td>
                    <td className="px-6 py-4">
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
      </CardBody>
    </Card>
  );
}
