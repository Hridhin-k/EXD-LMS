"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/auth/get-profile";
import { createClient } from "@/lib/supabase/server";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";
import type { ThemeMode } from "@/lib/theme/constants";
import { avatarFromUserMetadata } from "@/lib/utils/avatar";

const MAX_CONTACT_DIGITS = 10;

export interface UpdateProfileInput {
  fullName: string;
  mobileNumber?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

export async function syncProfileAvatarFromAuth() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  const avatarUrl = avatarFromUserMetadata(user.user_metadata);
  if (!avatarUrl) return;

  await supabase
    .from("profiles")
    .update({ avatar_url: avatarUrl })
    .eq("id", user.id);
}

export async function updateProfile(input: UpdateProfileInput) {
  const profile = await getProfile();
  if (!profile) return { error: "Not authenticated" };

  const fullName = input.fullName.trim();
  if (!fullName || fullName.length < 2) {
    return { error: "Name must be at least 2 characters." };
  }

  const mobileNumber = input.mobileNumber?.replace(/\D/g, "") ?? "";
  const emergencyContactPhone =
    input.emergencyContactPhone?.replace(/\D/g, "") ?? "";

  if (mobileNumber.length > MAX_CONTACT_DIGITS) {
    return { error: "Mobile number must be 10 digits or fewer." };
  }

  if (emergencyContactPhone.length > MAX_CONTACT_DIGITS) {
    return { error: "Emergency contact phone must be 10 digits or fewer." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      mobile_number: mobileNumber || null,
      address: input.address?.trim() || null,
      emergency_contact_name: input.emergencyContactName?.trim() || null,
      emergency_contact_phone: emergencyContactPhone || null,
    })
    .eq("id", profile.id);

  if (error) return { error: error.message };

  const base = ROLE_DASHBOARD_PATHS[profile.role];
  revalidatePath(base);
  revalidatePath(`${base}/profile`);
  revalidatePath("/admin/users");

  return { success: true };
}

export async function updateThemePreference(theme: ThemeMode) {
  const profile = await getProfile();
  if (!profile) return { error: "Not authenticated" };

  if (theme !== "light" && theme !== "dark") {
    return { error: "Invalid theme preference." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ preferred_theme: theme })
    .eq("id", profile.id);

  if (error) return { error: error.message };

  const base = ROLE_DASHBOARD_PATHS[profile.role];
  revalidatePath(base);
  revalidatePath(`${base}/profile`);

  return { success: true };
}
