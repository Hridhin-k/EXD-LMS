"use server";

import { revalidatePath } from "next/cache";
import { format } from "date-fns";
import { getProfile } from "@/lib/auth/get-profile";
import { createClient } from "@/lib/supabase/server";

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

  const supabase = await createClient();
  const { error } = await supabase.from("late_arrivals").insert({
    employee_id: profile.id,
    date: format(input.date, "yyyy-MM-dd"),
    arrival_time: input.arrivalTime,
    reason: input.reason.trim(),
    status: "reported",
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "You have already logged a late arrival for this date." };
    }
    return { error: error.message };
  }

  revalidatePath("/employee");
  revalidatePath("/employee/late");
  revalidatePath("/manager");
  revalidatePath("/manager/late");
  revalidatePath("/admin");

  return { success: true };
}

export async function acknowledgeLateArrival(arrivalId: string) {
  const profile = await getProfile();
  if (!profile || !["admin", "manager"].includes(profile.role)) {
    return { error: "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("late_arrivals")
    .update({ status: "acknowledged" })
    .eq("id", arrivalId);

  if (error) return { error: error.message };

  revalidatePath("/manager/late");
  revalidatePath("/admin");

  return { success: true };
}
