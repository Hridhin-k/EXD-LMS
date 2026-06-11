import { DEFAULT_LEAVE_BALANCES } from "@/lib/constants";
import type { LateArrival, LeaveBalance, LeaveRequest } from "@/lib/types/database";
import { computeApprovalRate, getDailyLateOffsetTrend } from "@/lib/utils/late-stats";
import { format, parseISO, subDays } from "date-fns";

export interface MemberAttendanceStats {
  leave: {
    utilizationPct: number;
    approvalRatePct: number;
    pendingCount: number;
    approvedDaysYtd: number;
    balances: { casual: number; sick: number; annual: number };
    usedPctByType: { casual: number; sick: number; annual: number };
  };
  late: {
    frequencyPct: number;
    countLast30Days: number;
    avgOffsetMinutes: number | null;
    monthOverMonthDelta: number;
    trend: { date: string; offsetMinutes: number; hasEntry: boolean }[];
  };
}

const WORKING_DAYS_WINDOW = 22;

function leaveUsedPct(remaining: number, total: number) {
  if (total <= 0) return 0;
  const used = Math.max(0, total - remaining);
  return Math.min(100, Math.round((used / total) * 100));
}

export function computeMemberAttendanceStats(
  balance: LeaveBalance | null,
  leaveRequests: LeaveRequest[],
  lateArrivals: LateArrival[]
): MemberAttendanceStats {
  const casualLeft = balance?.casual_left ?? DEFAULT_LEAVE_BALANCES.casual;
  const sickLeft = balance?.sick_left ?? DEFAULT_LEAVE_BALANCES.sick;
  const annualLeft = balance?.annual_left ?? DEFAULT_LEAVE_BALANCES.annual;

  const usedPctByType = {
    casual: leaveUsedPct(casualLeft, DEFAULT_LEAVE_BALANCES.casual),
    sick: leaveUsedPct(sickLeft, DEFAULT_LEAVE_BALANCES.sick),
    annual: leaveUsedPct(annualLeft, DEFAULT_LEAVE_BALANCES.annual),
  };

  const totalEntitlement =
    DEFAULT_LEAVE_BALANCES.casual +
    DEFAULT_LEAVE_BALANCES.sick +
    DEFAULT_LEAVE_BALANCES.annual;
  const totalRemaining = casualLeft + sickLeft + annualLeft;
  const utilizationPct = leaveUsedPct(totalRemaining, totalEntitlement);

  const decided = leaveRequests.filter((r) => r.status !== "pending");
  const approved = leaveRequests.filter((r) => r.status === "approved");
  const approvalRatePct = computeApprovalRate(approved.length, decided.length);
  const pendingCount = leaveRequests.filter((r) => r.status === "pending").length;
  const approvedDaysYtd = approved.reduce((sum, r) => sum + Number(r.days_count), 0);

  const thirtyDaysAgo = subDays(new Date(), 30);
  const recentLates = lateArrivals.filter(
    (a) => parseISO(a.date) >= thirtyDaysAgo
  );
  const uniqueLateDays = new Set(recentLates.map((a) => a.date)).size;
  const frequencyPct = Math.min(
    100,
    Math.round((uniqueLateDays / WORKING_DAYS_WINDOW) * 100)
  );

  const trend = getDailyLateOffsetTrend(lateArrivals, 30);
  const withEntry = trend.filter((d) => d.hasEntry);
  const avgOffsetMinutes =
    withEntry.length > 0
      ? Math.round(
          withEntry.reduce((s, d) => s + d.offsetMinutes, 0) / withEntry.length
        )
      : null;

  const now = new Date();
  const thisMonth = format(now, "yyyy-MM");
  const lastMonth = format(subDays(now, 32), "yyyy-MM");
  const thisMonthCount = lateArrivals.filter((a) =>
    a.date.startsWith(thisMonth)
  ).length;
  const lastMonthCount = lateArrivals.filter((a) =>
    a.date.startsWith(lastMonth)
  ).length;

  return {
    leave: {
      utilizationPct,
      approvalRatePct,
      pendingCount,
      approvedDaysYtd,
      balances: { casual: casualLeft, sick: sickLeft, annual: annualLeft },
      usedPctByType,
    },
    late: {
      frequencyPct,
      countLast30Days: uniqueLateDays,
      avgOffsetMinutes,
      monthOverMonthDelta: thisMonthCount - lastMonthCount,
      trend,
    },
  };
}
