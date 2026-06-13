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
  if (type === "casual") return "bg-success-muted text-tertiary";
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
      <div className="app-card rounded-2xl border border-border bg-surface-elevated p-8">
        <EmptyState
          title="No leave requests"
          description="Submit a new request to see it listed here."
        />
      </div>
    );
  }

  return (
    <div className="app-card surface-tint-accent card-accent-top accent-bar-accent overflow-hidden rounded-2xl border border-accent-container/12">
      <div className="overflow-x-auto">
        <table className="data-table w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Leave type
              </th>
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Dates
              </th>
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Days
              </th>
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Submitted
              </th>
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Reason
              </th>
              <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {requests.map((req) => (
              <tr key={req.id}>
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
                      {leaveTypeLabel(req.leave_type)}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-foreground">
                  {formatDate(req.start_date)}
                  {req.start_date !== req.end_date && (
                    <> – {formatDate(req.end_date)}</>
                  )}
                </td>
                <td className="px-5 py-4 font-medium tabular-nums text-foreground">
                  {req.days_count}
                </td>
                <td className="px-5 py-4 text-muted">
                  {formatDate(req.created_at.slice(0, 10))}
                </td>
                <td className="max-w-xs px-5 py-4">
                  <p className="line-clamp-2 text-muted">{req.reason}</p>
                  {req.status === "rejected" && req.review_comment && (
                    <p className="mt-1 text-xs text-error">
                      Feedback: {req.review_comment}
                    </p>
                  )}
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
          {requests.length} request{requests.length !== 1 ? "s" : ""} shown
        </span>
      </div>
    </div>
  );
}
