import { Calendar, HeartPulse, Palmtree } from "lucide-react";
import type { LeaveRequest, LeaveType, RequestStatus } from "@/lib/types/database";
import { EmptyState } from "@/components/ui/empty-state";
import {
  formatDate,
  leaveTypeLabel,
  requestStatusLabel,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface LeaveRequestsTableProps {
  requests: LeaveRequest[];
}

function LeaveTypeIcon({ type }: { type: LeaveType }) {
  const className = "h-4 w-4";
  if (type === "sick") return <HeartPulse className={`${className} text-error`} />;
  if (type === "casual") return <Calendar className={`${className} text-muted`} />;
  return <Palmtree className={`${className} text-accent-container`} />;
}

function iconBg(type: LeaveType) {
  if (type === "sick") return "bg-red-50 text-error";
  if (type === "casual") return "bg-surface-muted text-muted";
  return "bg-accent-muted text-accent-container";
}

function statusChip(status: RequestStatus) {
  if (status === "approved") {
    return "bg-tertiary/10 text-tertiary border-tertiary/20";
  }
  if (status === "rejected") {
    return "bg-error/10 text-error border-error/20";
  }
  return "bg-accent-container/10 text-accent-container border-accent-container/20";
}

export function LeaveRequestsTable({ requests }: LeaveRequestsTableProps) {
  if (requests.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface-elevated p-8 micro-shadow">
        <EmptyState
          title="No leave requests"
          description="Submit a new request to see it listed here."
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-elevated micro-shadow">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Leave Type
              </th>
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Date Range
              </th>
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Duration
              </th>
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {requests.map((req) => (
              <tr
                key={req.id}
                className="transition-colors hover:bg-surface-muted/50"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-lg",
                        iconBg(req.leave_type)
                      )}
                    >
                      <LeaveTypeIcon type={req.leave_type} />
                    </div>
                    <span className="font-medium text-foreground">
                      {leaveTypeLabel(req.leave_type).replace(" Leave", "")}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-foreground">
                  {formatDate(req.start_date)}
                  {req.start_date !== req.end_date && (
                    <> – {formatDate(req.end_date)}</>
                  )}
                </td>
                <td className="px-5 py-4 text-muted">
                  {req.days_count} day{req.days_count !== 1 ? "s" : ""}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={cn(
                      "rounded-full border px-3 py-1 text-[11px] font-bold tracking-tight",
                      statusChip(req.status)
                    )}
                  >
                    {requestStatusLabel(req.status).toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-border bg-surface-muted px-5 py-3">
        <span className="text-xs font-medium text-muted-foreground">
          Showing {requests.length} request{requests.length !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}
