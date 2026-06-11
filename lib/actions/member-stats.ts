"use server";

import { getProfile } from "@/lib/auth/get-profile";
import {
  getLeaveBalance,
  getMyLateArrivals,
  getMyLeaveRequests,
} from "@/lib/data/queries";
import { computeMemberAttendanceStats } from "@/lib/utils/member-attendance-stats";
import type { MemberAttendanceStats } from "@/lib/utils/member-attendance-stats";

export async function getMemberAttendanceStats(
  employeeId: string
): Promise<{ stats: MemberAttendanceStats } | { error: string }> {
  const profile = await getProfile();
  if (!profile) return { error: "Not authenticated" };
  if (profile.role !== "admin") return { error: "Not authorized" };

  const [balance, leaveRequests, lateArrivals] = await Promise.all([
    getLeaveBalance(employeeId),
    getMyLeaveRequests(employeeId),
    getMyLateArrivals(employeeId),
  ]);

  return {
    stats: computeMemberAttendanceStats(balance, leaveRequests, lateArrivals),
  };
}
