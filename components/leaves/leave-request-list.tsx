import type { LeaveRequest } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { PanelCard } from "@/components/employee/panel-card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  formatDate,
  leaveTypeLabel,
  requestStatusLabel,
} from "@/lib/utils/format";

interface LeaveRequestListProps {
  requests: LeaveRequest[];
  title?: string;
  emptyTitle?: string;
  showAuditTrail?: boolean;
}

function statusVariant(status: LeaveRequest["status"]) {
  return status;
}

export function LeaveRequestList({
  requests,
  title = "Leave History",
  emptyTitle = "No leave requests yet",
  showAuditTrail = true,
}: LeaveRequestListProps) {
  return (
    <PanelCard title={title} bodyClassName="p-0">
      {requests.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title={emptyTitle}
            description="Your submitted requests will appear here."
          />
        </div>
      ) : (
        <div className="divide-y divide-border-subtle">
          {requests.map((req) => (
            <div key={req.id} className="px-5 py-4 transition-colors hover:bg-surface-muted/50">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-foreground">
                      {leaveTypeLabel(req.leave_type)}
                    </p>
                    <p className="mt-0.5 text-sm text-muted">
                      {formatDate(req.start_date)} – {formatDate(req.end_date)} ·{" "}
                      {req.days_count} day{req.days_count !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <Badge variant={statusVariant(req.status)}>
                    {requestStatusLabel(req.status)}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted">
                  <span className="text-muted-foreground">Reason: </span>
                  {req.reason}
                </p>
                {showAuditTrail && (
                  <div className="mt-3 rounded-lg bg-surface-muted px-3 py-2 text-xs text-muted">
                    <p>Submitted {formatDate(req.created_at.slice(0, 10))}</p>
                    {req.status !== "pending" && req.reviewed_at && (
                      <p className="mt-1">
                        Reviewed {formatDate(req.reviewed_at.slice(0, 10))}
                        {req.review_comment && (
                          <span className="text-foreground">
                            {" "}
                            — &ldquo;{req.review_comment}&rdquo;
                          </span>
                        )}
                      </p>
                    )}
                    {req.status === "rejected" && !req.review_comment && (
                      <p className="mt-1 text-muted-foreground">No review comment provided</p>
                    )}
                  </div>
                )}
              </div>
          ))}
        </div>
      )}
    </PanelCard>
  );
}
