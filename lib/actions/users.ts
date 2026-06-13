"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/auth/get-profile";
import { createClient } from "@/lib/supabase/server";
import type {
  Department,
  ProfileStatus,
  TablesUpdate,
  UserRole,
} from "@/lib/types/database";

type ProfileUpdate = TablesUpdate<"profiles">;

const ADMIN_PATHS = ["/admin/users", "/admin/teams", "/admin/invites"];

function revalidateAdminMemberPaths() {
  for (const path of ADMIN_PATHS) {
    revalidatePath(path);
  }
}

async function clearTeamLeadReferences(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  exceptTeamId?: string | null
) {
  let query = supabase
    .from("teams")
    .update({ team_lead_id: null })
    .eq("team_lead_id", userId);

  if (exceptTeamId) {
    query = query.neq("id", exceptTeamId);
  }

  const { error } = await query;
  return error?.message ?? null;
}

async function assignAsTeamLead(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  teamId: string,
  departmentId: Department
) {
  const clearError = await clearTeamLeadReferences(supabase, userId, teamId);
  if (clearError) return clearError;

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      role: "team_lead",
      team_id: teamId,
      department_id: departmentId,
    })
    .eq("id", userId);

  if (profileError) return profileError.message;

  const { error: teamError } = await supabase
    .from("teams")
    .update({ team_lead_id: userId })
    .eq("id", teamId);

  return teamError?.message ?? null;
}

export async function updateUser(input: {
  userId: string;
  role?: UserRole;
  departmentId?: Department | null;
  teamId?: string | null;
  status?: ProfileStatus;
}) {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") {
    return { error: "Unauthorized" };
  }

  if (input.userId === profile.id && input.role && input.role !== "admin") {
    return { error: "You cannot demote your own admin account." };
  }

  const supabase = await createClient();
  const { data: existingUser } = await supabase
    .from("profiles")
    .select("role, department_id, team_id")
    .eq("id", input.userId)
    .single();

  if (!existingUser) return { error: "Member not found." };

  const updates: ProfileUpdate = {};
  if (input.role) updates.role = input.role;
  if (input.status) updates.status = input.status;

  if (input.role === "admin") {
    updates.department_id = null;
    updates.team_id = null;
  } else {
    if (input.departmentId !== undefined) {
      updates.department_id = input.departmentId;
    }
    if (input.teamId !== undefined) {
      updates.team_id = input.teamId;
    }
  }

  const effectiveRole = (updates.role ?? existingUser.role) as UserRole;
  let effectiveDepartment =
    updates.department_id !== undefined
      ? updates.department_id
      : existingUser.department_id;
  let effectiveTeam =
    updates.team_id !== undefined ? updates.team_id : existingUser.team_id;

  if (effectiveRole === "manager") {
    updates.team_id = null;
    effectiveTeam = null;
  }

  if (effectiveRole === "admin") {
    updates.department_id = null;
    updates.team_id = null;
    effectiveDepartment = null;
    effectiveTeam = null;
  }

  if (
    effectiveRole !== "admin" &&
    !effectiveDepartment &&
    input.departmentId === undefined
  ) {
    return { error: "Department is required for this role." };
  }

  if (effectiveRole === "team_lead" && !effectiveTeam) {
    return { error: "Team leads must be assigned to a team." };
  }

  if (effectiveTeam && effectiveDepartment) {
    const { data: team } = await supabase
      .from("teams")
      .select("department_id")
      .eq("id", effectiveTeam)
      .maybeSingle();

    if (!team || team.department_id !== effectiveDepartment) {
      return { error: "Team must belong to the member's department." };
    }
  }

  if (Object.keys(updates).length === 0) {
    return { error: "No changes to save." };
  }

  const demotingFromLead =
    existingUser.role === "team_lead" && effectiveRole !== "team_lead";
  const demotingFromManager =
    existingUser.role === "manager" && effectiveRole !== "manager";
  const unassigningTeam =
    existingUser.team_id &&
    (effectiveTeam === null || effectiveTeam === undefined);

  if (demotingFromLead || unassigningTeam) {
    const clearError = await clearTeamLeadReferences(supabase, input.userId);
    if (clearError) return { error: clearError };
  }

  if (demotingFromManager) {
    const { error: clearManagerError } = await supabase
      .from("teams")
      .update({ manager_id: null })
      .eq("manager_id", input.userId);

    if (clearManagerError) return { error: clearManagerError.message };
  }

  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", input.userId);

  if (error) return { error: error.message };

  if (effectiveRole === "team_lead" && effectiveTeam) {
    const dept = effectiveDepartment as Department;
    const leadError = await assignAsTeamLead(
      supabase,
      input.userId,
      effectiveTeam,
      dept
    );
    if (leadError) return { error: leadError };
  }

  revalidateAdminMemberPaths();
  return { success: true };
}
