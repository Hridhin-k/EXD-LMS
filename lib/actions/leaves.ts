"use server";

import { format } from "date-fns";
import { getProfile } from "@/lib/auth/get-profile";
import { isReviewer } from "@/lib/auth/permissions";
import { revalidateAfterLeaveChange } from "@/lib/auth/revalidate-dashboards";
import { createClient } from "@/lib/supabase/server";
import type { LeaveType, RequestStatus } from "@/lib/types/database";

export async function createLeaveRequest(input: {
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  reason: string;
}) {
  const profile = await getProfile();
  if (!profile) return { error: "Not authenticated" };

  if (!input.reason.trim()) {
    return { error: "Please provide a reason for your leave request." };
  }

  if (input.endDate < input.startDate) {
    return { error: "End date cannot be before start date." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("leave_requests").insert({
    employee_id: profile.id,
    leave_type: input.leaveType,
    start_date: format(input.startDate, "yyyy-MM-dd"),
    end_date: format(input.endDate, "yyyy-MM-dd"),
    reason: input.reason.trim(),
    status: "pending",
    days_count: 1,
  });

  if (error) return { error: error.message };

  revalidateAfterLeaveChange();
  return { success: true };
}

export async function reviewLeaveRequest(input: {
  requestId: string;
  status: Extract<RequestStatus, "approved" | "rejected">;
  reviewComment?: string;
}) {
  const profile = await getProfile();
  if (!profile || !isReviewer(profile.role)) {
    return { error: "You are not allowed to review leave requests." };
  }

  const supabase = await createClient();
  const { data: updated, error } = await supabase
    .from("leave_requests")
    .update({
      status: input.status,
      reviewed_by: profile.id,
      review_comment: input.reviewComment?.trim() || null,
    })
    .eq("id", input.requestId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (error) return { error: error.message };
  if (!updated) {
    return {
      error:
        "This request could not be updated. It may already be reviewed or you do not have permission.",
    };
  }

  revalidateAfterLeaveChange();
  return { success: true };
}
