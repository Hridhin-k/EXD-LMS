import { DEFAULT_LEAVE_BALANCES } from "@/lib/constants";
import type { LeaveBalance } from "@/lib/types/database";

export type LeaveBalanceType = "annual" | "sick" | "casual";

export function getLeaveEntitlement(type: LeaveBalanceType) {
  return DEFAULT_LEAVE_BALANCES[type];
}

export function getLeaveRemaining(balance: LeaveBalance, type: LeaveBalanceType) {
  return Number(balance[`${type}_left`]);
}

export function getLeaveUsed(balance: LeaveBalance, type: LeaveBalanceType) {
  const total = getLeaveEntitlement(type);
  const remaining = getLeaveRemaining(balance, type);
  return Math.max(0, Math.round((total - remaining) * 10) / 10);
}

export function getLeaveUsedPct(balance: LeaveBalance, type: LeaveBalanceType) {
  const total = getLeaveEntitlement(type);
  if (total <= 0) return 0;
  return Math.min(100, Math.round((getLeaveUsed(balance, type) / total) * 100));
}

export function formatLeaveBalanceSummary(
  balance: LeaveBalance,
  type: LeaveBalanceType
) {
  const total = getLeaveEntitlement(type);
  const remaining = getLeaveRemaining(balance, type);
  const used = getLeaveUsed(balance, type);
  return {
    total,
    remaining,
    used,
    usedPct: getLeaveUsedPct(balance, type),
    remainingLabel: `${remaining} of ${total} days left`,
    usedLabel: `${used} day${used !== 1 ? "s" : ""} used`,
  };
}
