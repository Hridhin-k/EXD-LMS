import Link from "next/link";
import { AlarmClock, Calendar, HeartPulse, Palmtree } from "lucide-react";
import type { LateArrival, LeaveRequest } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PanelCard } from "@/components/employee/panel-card";
import {
  formatDate,
  formatTime,
  lateStatusLabel,
  leaveTypeLabel,
  requestStatusLabel,
} from "@/lib/utils/format";

type HistoryRow =
  | { kind: "leave"; id: string; sortKey: string; request: LeaveRequest }
  | { kind: "late"; id: string; sortKey: string; arrival: LateArrival };

interface PersonalHistoryTableProps {
  leaveRequests: LeaveRequest[];
  lateArrivals: LateArrival[];
  limit?: number;
  showViewAll?: boolean;
}

function mergeHistory(
  leaveRequests: LeaveRequest[],
  lateArrivals: LateArrival[],
  limit?: number
): HistoryRow[] {
  const rows: HistoryRow[] = [
    ...leaveRequests.map((request) => ({
      kind: "leave" as const,
      id: request.id,
      sortKey: request.created_at,
      request,
    })),
    ...lateArrivals.map((arrival) => ({
      kind: "late" as const,
      id: arrival.id,
      sortKey: `${arrival.date}T${arrival.arrival_time}`,
      arrival,
    })),
  ].sort((a, b) => b.sortKey.localeCompare(a.sortKey));

  return limit != null ? rows.slice(0, limit) : rows;
}

function LeaveTypeIcon({ leaveType }: { leaveType: LeaveRequest["leave_type"] }) {
  const className = "h-4 w-4 shrink-0";
  if (leaveType === "sick") {
    return <HeartPulse className={`${className} text-error`} />;
  }
  if (leaveType === "casual") {
    return <Calendar className={`${className} text-tertiary`} />;
  }
  return <Palmtree className={`${className} text-accent-container`} />;
}

function durationLabel(request: LeaveRequest) {
  const range = `${formatDate(request.start_date)} – ${formatDate(request.end_date)}`;
  return `${range} (${request.days_count} day${request.days_count !== 1 ? "s" : ""})`;
}

export function PersonalHistoryTable({
  leaveRequests,
  lateArrivals,
  limit,
  showViewAll = false,
}: PersonalHistoryTableProps) {
  const rows = mergeHistory(leaveRequests, lateArrivals, limit);

  return (
    <PanelCard title="Personal History" bodyClassName="p-0">
      {rows.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No activity yet"
            description="Your leave requests and late arrivals will appear here."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Type
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Duration / Time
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
              {rows.map((row) => {
                if (row.kind === "leave") {
                  const { request } = row;
                  return (
                    <tr
                      key={`leave-${row.id}`}
                      className="transition-colors hover:bg-surface-muted/50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <LeaveTypeIcon leaveType={request.leave_type} />
                          <span className="font-medium text-foreground">
                            {leaveTypeLabel(request.leave_type)}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-muted">{durationLabel(request)}</td>
                      <td className="max-w-xs px-5 py-4 text-muted italic">
                        {request.reason}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={request.status}>
                          {requestStatusLabel(request.status)}
                        </Badge>
                      </td>
                    </tr>
                  );
                }

                const { arrival } = row;
                return (
                  <tr
                    key={`late-${row.id}`}
                    className="transition-colors hover:bg-surface-muted/50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <AlarmClock className="h-4 w-4 shrink-0 text-error" />
                        <span className="font-medium text-foreground">Late Arrival</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted">
                      {formatDate(arrival.date)}, {formatTime(arrival.arrival_time)}
                    </td>
                    <td className="max-w-xs px-5 py-4 text-muted italic">
                      {arrival.reason}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={arrival.status}>
                        {lateStatusLabel(arrival.status)}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {showViewAll && rows.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-4 border-t border-border bg-surface-muted px-5 py-4">
          <Link
            href="/employee/leaves"
            className="text-sm font-semibold text-accent-container hover:underline"
          >
            All leave requests
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link
            href="/employee/late"
            className="text-sm font-semibold text-accent-container hover:underline"
          >
            All late logs
          </Link>
        </div>
      )}
    </PanelCard>
  );
}
