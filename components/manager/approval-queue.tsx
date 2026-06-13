"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { reviewLeaveRequest } from "@/lib/actions/leaves";
import { toast } from "@/lib/utils/toast";
import type { EmployeeSummary, LeaveRequest } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { departmentLabel, formatDate, leaveTypeLabel } from "@/lib/utils/format";

type PendingRequest = LeaveRequest & {
  employee: EmployeeSummary;
};

interface ApprovalQueueProps {
  requests: PendingRequest[];
  scope?: "department" | "organization" | "team";
}

export function ApprovalQueue({
  requests,
  scope = "department",
}: ApprovalQueueProps) {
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

  if (requests.length === 0) {
    return (
      <EmptyState
        title="No pending approvals"
        description={
          scope === "organization"
            ? "All leave requests across the organization have been reviewed."
            : scope === "team"
              ? "All leave requests from your team have been reviewed."
              : "All leave requests from your department have been reviewed."
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((req) => {
        const rowPending = isPending && activeId === req.id;
        return (
        <Card key={req.id}>
          <CardBody className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-foreground">
                  {req.employee.full_name}
                </p>
                <p className="text-xs text-muted">{req.employee.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge>{leaveTypeLabel(req.leave_type)}</Badge>
                <Badge variant="pending">Pending</Badge>
              </div>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Dates</p>
                <p className="font-medium text-foreground">
                  {formatDate(req.start_date)} – {formatDate(req.end_date)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Working days</p>
                <p className="font-medium text-foreground">{req.days_count}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Submitted</p>
                <p className="font-medium text-foreground">
                  {formatDate(req.created_at.slice(0, 10))}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Department</p>
                <p className="font-medium text-foreground">
                  {departmentLabel(req.employee.department_id)}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Reason</p>
              <p className="mt-1 text-sm text-muted">{req.reason}</p>
            </div>
            <Textarea
              label="Review comment (optional)"
              placeholder="Optional note for the employee (e.g. coverage plan, reason for rejection)…"
              value={comments[req.id] ?? ""}
              onChange={(e) =>
                setComments((prev) => ({ ...prev, [req.id]: e.target.value }))
              }
              disabled={rowPending}
              rows={3}
              className="min-h-[5.5rem] resize-y text-sm leading-relaxed"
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
          </CardBody>
        </Card>
        );
      })}
    </div>
  );
}
