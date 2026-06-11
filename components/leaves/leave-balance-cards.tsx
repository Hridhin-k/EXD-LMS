import { Calendar, HeartPulse, Palmtree } from "lucide-react";
import type { LeaveBalance } from "@/lib/types/database";
import { DEFAULT_LEAVE_BALANCES } from "@/lib/constants";
import { StatCard } from "@/components/ui/stat-card";

interface LeaveBalanceCardsProps {
  balance: LeaveBalance;
}

function progressPct(left: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((left / total) * 100);
}

export function LeaveBalanceCards({ balance }: LeaveBalanceCardsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      <StatCard
        label="Annual Leave"
        value={balance.annual_left}
        hint="Days Left"
        className="p-6"
        icon={Palmtree}
        accent="annual"
        progress={progressPct(balance.annual_left, DEFAULT_LEAVE_BALANCES.annual)}
      />
      <StatCard
        label="Sick Leave"
        value={balance.sick_left}
        hint="Days Left"
        icon={HeartPulse}
        className="p-6"
        accent="sick"
        progress={progressPct(balance.sick_left, DEFAULT_LEAVE_BALANCES.sick)}
      />
      <StatCard
        label="Casual Leave"
        value={balance.casual_left}
        hint="Days Left"
        icon={Calendar}
        className="p-6"
        accent="casual"
        progress={progressPct(balance.casual_left, DEFAULT_LEAVE_BALANCES.casual)}
      />
    </div>
  );
}
