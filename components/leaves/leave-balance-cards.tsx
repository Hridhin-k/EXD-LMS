import type { LeaveBalance } from "@/lib/types/database";
import { StatCard } from "@/components/ui/stat-card";

interface LeaveBalanceCardsProps {
  balance: LeaveBalance;
}

export function LeaveBalanceCards({ balance }: LeaveBalanceCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard
        label="Casual Leave"
        value={balance.casual_left}
        hint="days remaining"
      />
      <StatCard
        label="Sick Leave"
        value={balance.sick_left}
        hint="days remaining"
      />
      <StatCard
        label="Annual Leave"
        value={balance.annual_left}
        hint="days remaining"
      />
    </div>
  );
}
