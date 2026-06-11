"use client";

import { useState, useTransition } from "react";
import { reviewLeaveRequest } from "@/lib/actions/leaves";
import type { LeaveRequest, Profile } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { departmentLabel, formatDate, leaveTypeLabel } from "@/lib/utils/format";

type PendingRequest = LeaveRequest & {
  employee: Pick<Profile, "full_name" | "email" | "wing">;
};

interface ApprovalQueueProps {
  requests: PendingRequest[];
}

export function ApprovalQueue({ requests }: ApprovalQueueProps) {
  const [isPending, startTransition] = useTransition();
  const [comments, setComments] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  function handleReview(
    requestId: string,
    status: "approved" | "rejected"
  ) {
    setError(null);
    startTransition(async () => {
      const result = await reviewLeaveRequest({
        requestId,
        status,
        reviewComment: comments[requestId],
      });
      if (result.error) setError(result.error);
    });
  }

  if (requests.length === 0) {
    return (
      <EmptyState
        title="No pending approvals"
        description="All leave requests from your department have been reviewed."
      />
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {requests.map((req) => (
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
            <div className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Dates</p>
                <p className="font-medium text-foreground">
                  {formatDate(req.start_date)} – {formatDate(req.end_date)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Working Days</p>
                <p className="font-medium text-foreground">{req.days_count}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Department</p>
                <p className="font-medium text-foreground">
                  {departmentLabel(req.employee.wing)}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Reason</p>
              <p className="mt-1 text-sm text-muted">{req.reason}</p>
            </div>
            <Textarea
              label="Review Comment (optional)"
              placeholder="Add a note for the employee…"
              value={comments[req.id] ?? ""}
              onChange={(e) =>
                setComments((prev) => ({ ...prev, [req.id]: e.target.value }))
              }
            />
            <div className="flex flex-wrap gap-3">
              <Button
                disabled={isPending}
                onClick={() => handleReview(req.id, "approved")}
              >
                Approve
              </Button>
              <Button
                variant="secondary"
                disabled={isPending}
                onClick={() => handleReview(req.id, "rejected")}
              >
                Reject
              </Button>
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
