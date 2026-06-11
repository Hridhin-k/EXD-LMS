"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { reviewLeaveRequest } from "@/lib/actions/leaves";
import type { LeaveRequest, Profile } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { departmentLabel, formatDate, leaveTypeLabel } from "@/lib/utils/format";

type PendingRequest = LeaveRequest & {
  employee: Pick<Profile, "full_name" | "email" | "wing">;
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

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface-elevated micro-shadow">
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

      {error && (
        <p className="mx-6 mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {requests.length === 0 ? (
        <div className="p-6">
          <EmptyState title="No pending leave requests" />
        </div>
      ) : (
        <div className="max-h-[600px] divide-y divide-border-subtle overflow-y-auto">
          {requests.map((req) => (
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
                        {departmentLabel(req.employee.wing)} ·{" "}
                        {leaveTypeLabel(req.leave_type)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-foreground">
                        {formatDate(req.start_date)} – {formatDate(req.end_date)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {req.days_count} working day{req.days_count !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  {req.reason && (
                    <p className="mb-4 text-sm italic text-muted-foreground">
                      &ldquo;{req.reason}&rdquo;
                    </p>
                  )}
                  <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
                    <input
                      type="text"
                      placeholder="Add a comment…"
                      value={comments[req.id] ?? ""}
                      onChange={(e) =>
                        setComments((prev) => ({
                          ...prev,
                          [req.id]: e.target.value,
                        }))
                      }
                      className="h-10 flex-1 rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent-container focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isPending}
                        className="bg-red-50 text-error hover:bg-red-100"
                        onClick={() => handleReview(req.id, "rejected")}
                      >
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleReview(req.id, "approved")}
                      >
                        Approve
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
