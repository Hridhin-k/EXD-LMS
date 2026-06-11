"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/auth/get-profile";
import { createClient } from "@/lib/supabase/server";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";

export async function updateProfile(input: { fullName: string }) {
  const profile = await getProfile();
  if (!profile) return { error: "Not authenticated" };

  const fullName = input.fullName.trim();
  if (!fullName || fullName.length < 2) {
    return { error: "Name must be at least 2 characters." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName })
    .eq("id", profile.id);

  if (error) return { error: error.message };

  const base = ROLE_DASHBOARD_PATHS[profile.role];
  revalidatePath(base);
  revalidatePath(`${base}/profile`);

  return { success: true };
}
