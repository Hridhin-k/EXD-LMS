import { Calendar, HeartPulse, Palmtree } from "lucide-react";
import type { LeaveBalance } from "@/lib/types/database";
import { formatLeaveBalanceSummary } from "@/lib/utils/leave-balance";
import { StatCard } from "@/components/ui/stat-card";

interface LeaveBalanceCardsProps {
  balance: LeaveBalance;
}

const CARD_CONFIG = [
  {
    type: "annual" as const,
    label: "Annual Leave",
    icon: Palmtree,
    accent: "annual" as const,
  },
  {
    type: "sick" as const,
    label: "Sick Leave",
    icon: HeartPulse,
    accent: "sick" as const,
  },
  {
    type: "casual" as const,
    label: "Casual Leave",
    icon: Calendar,
    accent: "casual" as const,
  },
];

export function LeaveBalanceCards({ balance }: LeaveBalanceCardsProps) {
  return (
    <section aria-labelledby="leave-balance-heading">
      <div className="mb-4">
        <h2 id="leave-balance-heading" className="text-lg font-semibold text-foreground">
          Your leave balance
        </h2>
        <p className="mt-1 text-sm text-muted">
          Days remaining out of your yearly allowance. Used days are deducted when
          requests are approved.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {CARD_CONFIG.map(({ type, label, icon, accent }) => {
          const summary = formatLeaveBalanceSummary(balance, type);
          return (
            <StatCard
              key={type}
              label={label}
              value={summary.remaining}
              hint={`of ${summary.total} days`}
              subtext={summary.usedLabel}
              icon={icon}
              accent={accent}
              progress={summary.usedPct}
              progressLabel={`${summary.used} of ${summary.total} days used`}
              className="p-6"
            />
          );
        })}
      </div>
    </section>
  );
}
