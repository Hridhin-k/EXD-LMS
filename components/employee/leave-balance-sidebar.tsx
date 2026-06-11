import { Wallet } from "lucide-react";
import type { LeaveBalance } from "@/lib/types/database";

interface LeaveBalanceSidebarProps {
  balance: LeaveBalance;
}

const rows = [
  { key: "annual" as const, label: "Annual Leave", bar: "bg-accent-muted" },
  { key: "sick" as const, label: "Sick Leave", bar: "bg-surface-muted" },
  { key: "casual" as const, label: "Casual Leave", bar: "bg-tertiary/30" },
];

export function LeaveBalanceSidebar({ balance }: LeaveBalanceSidebarProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-elevated micro-shadow">
      <div className="border-b border-border bg-accent-container/5 p-5">
        <h3 className="flex items-center gap-2 text-base font-semibold text-accent-container">
          <Wallet className="h-5 w-5" />
          Current Balances
        </h3>
      </div>
      <div className="space-y-3 p-5">
        {rows.map(({ key, label, bar }) => (
          <div
            key={key}
            className="flex items-center justify-between rounded-lg border border-transparent p-3 transition-colors hover:border-border-subtle hover:bg-surface-muted"
          >
            <div className="flex items-center gap-3">
              <div className={`h-8 w-1 rounded-full ${bar}`} />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {label}
                </p>
                <p className="text-lg font-semibold text-foreground">
                  {balance[`${key}_left`]}
                  <span className="ml-1 text-sm font-normal text-muted">days</span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-border bg-surface-muted p-4 text-center">
        <p className="text-xs text-muted">
          Balances update when leave requests are approved.
        </p>
      </div>
    </div>
  );
}
