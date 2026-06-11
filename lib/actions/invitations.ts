"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/auth/get-profile";
import { createClient } from "@/lib/supabase/server";
import type { CompanyWing, UserRole } from "@/lib/types/database";

export async function sendInvitation(input: {
  email: string;
  role: UserRole;
  wing?: CompanyWing | null;
}) {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") {
    return { error: "Unauthorized" };
  }

  const email = input.email.trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return { error: "Please enter a valid email address." };
  }

  const wing = input.role === "admin" ? null : input.wing ?? null;
  if (input.role !== "admin" && !wing) {
    return { error: "Please select a department for this role." };
  }

  const supabase = await createClient();

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existingProfile) {
    return { error: "This person already has an account." };
  }

  const { error } = await supabase.from("invitations").insert({
    email,
    role: input.role,
    wing,
    invited_by: profile.id,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "A pending invitation already exists for this email." };
    }
    return { error: error.message };
  }

  revalidatePath("/admin/invites");
  return { success: true };
}

export async function revokeInvitation(invitationId: string) {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") {
    return { error: "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("invitations")
    .delete()
    .eq("id", invitationId)
    .is("accepted_at", null);

  if (error) return { error: error.message };

  revalidatePath("/admin/invites");
  return { success: true };
}
