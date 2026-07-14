"use server";

import { format } from "date-fns";
import { getProfile } from "@/lib/auth/get-profile";
import { isReviewer } from "@/lib/auth/permissions";
import { revalidateAfterLateChange } from "@/lib/auth/revalidate-dashboards";
import { createClient } from "@/lib/supabase/server";
import { formatTime } from "@/lib/utils/format";
import { getDepartmentWorkStartTime } from "@/lib/utils/work-hours";

export async function createLateArrival(input: {
  date: Date;
  arrivalTime: string;
  reason: string;
}) {
  const profile = await getProfile();
  if (!profile) return { error: "Not authenticated" };

  if (!input.reason.trim()) {
    return { error: "Please provide a reason for your late arrival." };
  }

  const workStartTime = getDepartmentWorkStartTime(profile.department_id);
  if (input.arrivalTime < workStartTime) {
    return {
      error: `Arrival time must be ${formatTime(workStartTime)} or later for your department.`,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("late_arrivals").insert({
    employee_id: profile.id,
    date: format(input.date, "yyyy-MM-dd"),
    arrival_time: input.arrivalTime,
    reason: input.reason.trim(),
    status: "reported",
    source: "self",
    logged_by: profile.id,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "You have already logged a late arrival for this date." };
    }
    return { error: error.message };
  }

  revalidateAfterLateChange();
  return { success: true };
}

export async function acknowledgeLateArrival(arrivalId: string) {
  const profile = await getProfile();
  if (!profile || !isReviewer(profile.role)) {
    return { error: "You are not allowed to review late arrivals." };
  }

  const supabase = await createClient();
  const { data: updated, error } = await supabase
    .from("late_arrivals")
    .update({ status: "acknowledged" })
    .eq("id", arrivalId)
    .eq("source", "self")
    .eq("status", "reported")
    .select("id")
    .maybeSingle();

  if (error) return { error: error.message };
  if (!updated) {
    return {
      error:
        "This late log could not be updated. It may already be reviewed, reviewer-created, or you do not have permission.",
    };
  }

  revalidateAfterLateChange();
  return { success: true };
}

export async function markLateForMember(input: {
  employeeId: string;
  date: Date;
  arrivalTime: string;
  reason: string;
}) {
  const profile = await getProfile();
  if (!profile || !isReviewer(profile.role)) {
    return { error: "You are not allowed to mark late attendance for others." };
  }

  if (!input.reason.trim()) {
    return { error: "Please provide a reason for the late arrival." };
  }

  const supabase = await createClient();
  const { data: employee } = await supabase
    .from("profiles")
    .select("department_id")
    .eq("id", input.employeeId)
    .maybeSingle();

  const workStartTime = getDepartmentWorkStartTime(employee?.department_id);
  if (input.arrivalTime < workStartTime) {
    return {
      error: `Arrival time must be ${formatTime(workStartTime)} or later for this employee's department.`,
    };
  }

  const { error } = await supabase.from("late_arrivals").insert({
    employee_id: input.employeeId,
    date: format(input.date, "yyyy-MM-dd"),
    arrival_time: input.arrivalTime,
    reason: input.reason.trim(),
    status: "acknowledged",
    source: "superior",
    logged_by: profile.id,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "This employee already has a late entry for this date." };
    }
    if (error.code === "42501") {
      return { error: "You do not have permission to mark late for this person." };
    }
    return { error: error.message };
  }

  revalidateAfterLateChange();
  return { success: true };
}
