"use client";

import { useMemo, useState } from "react";
import type { LeaveBalance, LeaveRequest, RequestStatus } from "@/lib/types/database";
import { LeaveBalanceSidebar } from "@/components/employee/leave-balance-sidebar";
import { LeavePolicyReminder } from "@/components/employee/leave-policy-reminder";
import { LeaveRequestsTable } from "@/components/employee/leave-requests-table";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { MetricTiles } from "@/components/ui/metric-tiles";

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

  const counts = useMemo(() => {
    return {
      all: requests.length,
      pending: requests.filter((r) => r.status === "pending").length,
      approved: requests.filter((r) => r.status === "approved").length,
      rejected: requests.filter((r) => r.status === "rejected").length,
    };
  }, [requests]);

  return (
    <div className="space-y-6">
      <MetricTiles
        tiles={[
          {
            key: "pending",
            label: "Awaiting approval",
            value: counts.pending,
            tone: "text-accent-container",
          },
          {
            key: "approved",
            label: "Approved",
            value: counts.approved,
            tone: "text-tertiary",
          },
          {
            key: "rejected",
            label: "Rejected",
            value: counts.rejected,
            tone: "text-error",
          },
          {
            key: "all",
            label: "Total submitted",
            value: counts.all,
          },
        ]}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-9">
          <FilterTabs
            label="Filter by status"
            tabs={FILTERS.map((filter) => ({
              value: filter.value,
              label: filter.label,
              count: counts[filter.value],
            }))}
            value={statusFilter}
            onChange={setStatusFilter}
          />

          <LeaveRequestsTable requests={filtered} />
        </div>

        <aside className="space-y-6 lg:col-span-3">
          {balance ? (
            <LeaveBalanceSidebar balance={balance} />
          ) : (
            <div className="rounded-xl border border-border bg-surface-muted p-5 text-sm text-muted">
              Leave balance is not available yet. Contact your administrator if
              this looks wrong.
            </div>
          )}
          <LeavePolicyReminder />
        </aside>
      </div>
    </div>
  );
}
