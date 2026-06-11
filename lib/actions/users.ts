"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/auth/get-profile";
import { createClient } from "@/lib/supabase/server";
import type {
  CompanyWing,
  ProfileStatus,
  TablesUpdate,
  UserRole,
} from "@/lib/types/database";

type ProfileUpdate = TablesUpdate<"profiles">;

export async function updateUser(input: {
  userId: string;
  role?: UserRole;
  wing?: CompanyWing | null;
  status?: ProfileStatus;
}) {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") {
    return { error: "Unauthorized" };
  }

  if (input.userId === profile.id && input.role && input.role !== "admin") {
    return { error: "You cannot demote your own admin account." };
  }

  const updates: ProfileUpdate = {};
  if (input.role) updates.role = input.role;
  if (input.status) updates.status = input.status;

  const role = input.role;
  if (role === "admin") {
    updates.wing = null;
  } else if (input.wing !== undefined) {
    updates.wing = input.wing;
  }

  if (role && role !== "admin" && updates.wing === undefined) {
    const supabase = await createClient();
    const { data: existing } = await supabase
      .from("profiles")
      .select("wing")
      .eq("id", input.userId)
      .single();
    if (!existing?.wing && !input.wing) {
      return { error: "Department is required for this role." };
    }
  }

  if (Object.keys(updates).length === 0) {
    return { error: "No changes to save." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", input.userId);

  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  return { success: true };
}
