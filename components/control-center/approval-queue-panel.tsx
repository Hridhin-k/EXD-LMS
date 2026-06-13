"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { reviewLeaveRequest } from "@/lib/actions/leaves";
import type { EmployeeSummary, LeaveRequest } from "@/lib/types/database";
import { toast } from "@/lib/utils/toast";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Textarea } from "@/components/ui/textarea";
import { departmentLabel, formatDate, leaveTypeLabel } from "@/lib/utils/format";

type PendingRequest = LeaveRequest & {
  employee: EmployeeSummary;
};

interface ApprovalQueuePanelProps {
  requests: PendingRequest[];
  viewAllHref: string;
  subtitle?: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function ApprovalQueuePanel({
  requests,
  viewAllHref,
  subtitle = "Pending requests requiring manager authorization.",
}: ApprovalQueuePanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [comments, setComments] = useState<Record<string, string>>({});
  const [activeId, setActiveId] = useState<string | null>(null);

  function handleReview(
    requestId: string,
    status: "approved" | "rejected"
  ) {
    setActiveId(requestId);
    startTransition(async () => {
      const result = await reviewLeaveRequest({
        requestId,
        status,
        reviewComment: comments[requestId],
      });
      setActiveId(null);
      if (result.error) {
        toast.error("Could not update request", result.error);
        return;
      }
      toast.success(
        status === "approved" ? "Leave approved" : "Leave rejected"
      );
      router.refresh();
    });
  }

  return (
    <div className="app-card flex flex-col overflow-hidden rounded-lg border border-border bg-surface-elevated">
      <div className="flex items-start justify-between gap-4 border-b border-border-subtle p-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Leave Approval Queue
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <Link
          href={viewAllHref}
          className="shrink-0 text-sm font-semibold text-accent-container hover:underline"
        >
          View all
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="p-6">
          <EmptyState title="No pending leave requests" />
        </div>
      ) : (
        <div className="max-h-[600px] divide-y divide-border-subtle overflow-y-auto">
          {requests.map((req) => {
            const rowPending = isPending && activeId === req.id;
            return (
              <div
                key={req.id}
                className="p-6 transition-colors hover:bg-surface-muted/40"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-muted text-sm font-bold text-accent">
                    {getInitials(req.employee.full_name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="font-semibold text-foreground">
                          {req.employee.full_name}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {departmentLabel(req.employee.department_id)} ·{" "}
                          {leaveTypeLabel(req.leave_type)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold text-foreground">
                          {formatDate(req.start_date)} –{" "}
                          {formatDate(req.end_date)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {req.days_count} working day
                          {req.days_count !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    {req.reason && (
                      <p className="mb-4 text-sm italic text-muted-foreground">
                        &ldquo;{req.reason}&rdquo;
                      </p>
                    )}
                    <div className="space-y-3 border-t border-border-subtle pt-4">
                      <Textarea
                        label="Review comment (optional)"
                        placeholder="Optional note for the employee (e.g. coverage plan, reason for rejection)…"
                        value={comments[req.id] ?? ""}
                        onChange={(e) =>
                          setComments((prev) => ({
                            ...prev,
                            [req.id]: e.target.value,
                          }))
                        }
                        disabled={rowPending}
                        rows={2}
                        className="min-h-[4.5rem] resize-none text-sm leading-relaxed"
                      />
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={rowPending}
                          className="min-w-[5.5rem] bg-error-muted text-error hover:opacity-90"
                          onClick={() => handleReview(req.id, "rejected")}
                        >
                          {rowPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Reject"
                          )}
                        </Button>
                        <Button
                          size="sm"
                          disabled={rowPending}
                          className="min-w-[5.5rem]"
                          onClick={() => handleReview(req.id, "approved")}
                        >
                          {rowPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Approve"
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
