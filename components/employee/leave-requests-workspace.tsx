"use client";

import { useMemo, useState } from "react";
import type { LeaveBalance, LeaveRequest, RequestStatus } from "@/lib/types/database";
import { LeaveBalanceSidebar } from "@/components/employee/leave-balance-sidebar";
import { LeavePolicyReminder } from "@/components/employee/leave-policy-reminder";
import { LeaveRequestDialog } from "@/components/employee/leave-request-dialog";
import { LeaveRequestsTable } from "@/components/employee/leave-requests-table";
import { cn } from "@/lib/utils/cn";

const FILTERS: Array<{ value: RequestStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

interface LeaveRequestsWorkspaceProps {
  requests: LeaveRequest[];
  balance: LeaveBalance | null;
}

export function LeaveRequestsWorkspace({
  requests,
  balance,
}: LeaveRequestsWorkspaceProps) {
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "all">("all");

  const filtered = useMemo(() => {
    if (statusFilter === "all") return requests;
    return requests.filter((r) => r.status === statusFilter);
  }, [requests, statusFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Leave Requests
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage and track your absence history and pending approvals.
          </p>
        </div>
        <LeaveRequestDialog />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-9">
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-elevated p-4 micro-shadow md:flex-row md:items-center md:justify-between">
            <div className="flex rounded-lg bg-surface-muted p-1">
              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setStatusFilter(filter.value)}
                  className={cn(
                    "rounded-md px-4 py-1.5 text-xs font-medium transition-colors",
                    statusFilter === filter.value
                      ? "bg-surface-elevated font-semibold text-accent-container shadow-sm"
                      : "text-muted hover:text-foreground"
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <LeaveRequestsTable requests={filtered} />
        </div>

        <aside className="space-y-6 lg:col-span-3">
          {balance && <LeaveBalanceSidebar balance={balance} />}
          <LeavePolicyReminder />
        </aside>
      </div>
    </div>
  );
}
