"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/auth/get-profile";
import { createClient } from "@/lib/supabase/server";
import type { Department, UserRole } from "@/lib/types/database";
import { emailValidationMessage, normalizeEmail } from "@/lib/utils/email";

export async function sendInvitation(input: {
  email: string;
  role: UserRole;
  departmentId?: Department | null;
  teamId?: string | null;
}) {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") {
    return { error: "Unauthorized" };
  }

  const email = normalizeEmail(input.email);
  const emailError = emailValidationMessage(email);
  if (emailError) return { error: emailError };

  const departmentId =
    input.role === "admin" ? null : input.departmentId ?? null;
  if (input.role !== "admin" && !departmentId) {
    return { error: "Please select a department for this role." };
  }

  const needsTeam =
    input.role === "team_lead" ||
    input.role === "employee" ||
    input.role === "intern";

  if (needsTeam && !input.teamId) {
    return { error: "Please select a team for this role." };
  }

  const supabase = await createClient();

  if (input.teamId && departmentId) {
    const { data: team } = await supabase
      .from("teams")
      .select("department_id")
      .eq("id", input.teamId)
      .maybeSingle();

    if (!team || team.department_id !== departmentId) {
      return { error: "Selected team does not belong to this department." };
    }
  }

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
    department_id: departmentId,
    team_id: input.teamId ?? null,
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
