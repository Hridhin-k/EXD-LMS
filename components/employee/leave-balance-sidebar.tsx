import { Wallet } from "lucide-react";
import type { LeaveBalance } from "@/lib/types/database";
import { formatLeaveBalanceSummary } from "@/lib/utils/leave-balance";
import { cn } from "@/lib/utils/cn";

interface LeaveBalanceSidebarProps {
  balance: LeaveBalance;
}

const rows = [
  { type: "annual" as const, label: "Annual Leave", bar: "bg-accent-container" },
  { type: "sick" as const, label: "Sick Leave", bar: "bg-error" },
  { type: "casual" as const, label: "Casual Leave", bar: "bg-tertiary" },
];

export function LeaveBalanceSidebar({ balance }: LeaveBalanceSidebarProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-elevated micro-shadow">
      <div className="border-b border-border bg-accent-container/5 p-5">
        <h3 className="flex items-center gap-2 text-base font-semibold text-accent-container">
          <Wallet className="h-5 w-5" />
          Leave balance
        </h3>
        <p className="mt-1 text-xs text-muted">
          Remaining days from your yearly allowance
        </p>
      </div>
      <div className="space-y-4 p-5">
        {rows.map(({ type, label, bar }) => {
          const summary = formatLeaveBalanceSummary(balance, type);
          return (
            <div key={type} className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-sm font-semibold tabular-nums text-foreground">
                  {summary.remaining}
                  <span className="font-normal text-muted"> / {summary.total}</span>
                </p>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className={cn("h-full rounded-full transition-all", bar)}
                  style={{ width: `${summary.usedPct}%` }}
                />
              </div>
              <p className="text-xs text-muted">
                {summary.usedLabel} · {summary.remainingLabel}
              </p>
            </div>
          );
        })}
      </div>
      <div className="border-t border-border bg-surface-muted p-4 text-center">
        <p className="text-xs text-muted">
          Pending requests do not reduce your balance until approved.
        </p>
      </div>
    </div>
  );
}
