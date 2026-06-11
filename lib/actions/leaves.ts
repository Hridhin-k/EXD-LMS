"use server";

import { revalidatePath } from "next/cache";
import { format } from "date-fns";
import { getProfile } from "@/lib/auth/get-profile";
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

  revalidatePath("/employee");
  revalidatePath("/employee/leaves");
  revalidatePath("/manager");
  revalidatePath("/manager/approvals");
  revalidatePath("/admin");

  return { success: true };
}

export async function reviewLeaveRequest(input: {
  requestId: string;
  status: Extract<RequestStatus, "approved" | "rejected">;
  reviewComment?: string;
}) {
  const profile = await getProfile();
  if (!profile || !["admin", "manager"].includes(profile.role)) {
    return { error: "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("leave_requests")
    .update({
      status: input.status,
      reviewed_by: profile.id,
      review_comment: input.reviewComment?.trim() || null,
    })
    .eq("id", input.requestId)
    .eq("status", "pending");

  if (error) return { error: error.message };

  revalidatePath("/manager");
  revalidatePath("/manager/approvals");
  revalidatePath("/admin");
  revalidatePath("/employee");
  revalidatePath("/employee/leaves");

  return { success: true };
}
