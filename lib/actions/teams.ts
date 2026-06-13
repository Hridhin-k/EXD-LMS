"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/auth/get-profile";
import { MANAGER_LEAD_EXCLUSIVE_MESSAGE } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { Department, Profile, TablesUpdate } from "@/lib/types/database";

type TeamUpdate = TablesUpdate<"teams">;

const TEAM_PATHS = [
  "/admin/teams",
  "/admin/users",
  "/admin/invites",
  "/manager/teams",
];

function revalidateTeamPaths() {
  for (const path of TEAM_PATHS) {
    revalidatePath(path);
  }
}

async function requireAdmin() {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") {
    return { error: "Unauthorized" as const, profile: null };
  }
  return { profile, error: null };
}

async function getTeamIfManageable(
  supabase: Awaited<ReturnType<typeof createClient>>,
  teamId: string,
  actor: Profile
) {
  const { data: team } = await supabase
    .from("teams")
    .select("*")
    .eq("id", teamId)
    .single();

  if (!team) return { error: "Team not found." as const, team: null };

  if (actor.role === "admin") return { team, error: null };

  if (actor.role === "manager" && team.manager_id === actor.id) {
    return { team, error: null };
  }

  return { error: "Unauthorized" as const, team: null };
}

function managerLeadConflict(
  managerId: string | null | undefined,
  teamLeadId: string | null | undefined
): string | null {
  if (managerId && teamLeadId && managerId === teamLeadId) {
    return MANAGER_LEAD_EXCLUSIVE_MESSAGE;
  }
  return null;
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

  await query;
}

async function validateManagerCandidate(
  supabase: Awaited<ReturnType<typeof createClient>>,
  managerId: string,
  departmentId: Department
) {
  const { data: candidate } = await supabase
    .from("profiles")
    .select("id, role, department_id, status")
    .eq("id", managerId)
    .maybeSingle();

  if (!candidate || candidate.status !== "active") {
    return "Please select an active member from this department.";
  }

  if (candidate.role === "admin" || candidate.role === "intern") {
    return "Admins and interns cannot be assigned as team managers.";
  }

  if (candidate.role === "manager" && candidate.department_id !== departmentId) {
    return "This manager belongs to a different department.";
  }

  if (
    (candidate.role === "employee" || candidate.role === "team_lead") &&
    candidate.department_id &&
    candidate.department_id !== departmentId
  ) {
    return "This person belongs to a different department.";
  }

  return null;
}

async function promoteToManager(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  departmentId: Department
): Promise<string | null> {
  const { data: candidate } = await supabase
    .from("profiles")
    .select("id, role, department_id, team_id, status")
    .eq("id", userId)
    .maybeSingle();

  if (!candidate || candidate.status !== "active") {
    return "Manager candidate not found.";
  }

  if (candidate.role === "admin" || candidate.role === "intern") {
    return "This person cannot be assigned as a manager.";
  }

  if (candidate.role === "team_lead") {
    await clearTeamLeadReferences(supabase, userId);
    await supabase
      .from("teams")
      .update({ team_lead_id: null })
      .eq("team_lead_id", userId);
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      role: "manager",
      department_id: departmentId,
      team_id: null,
    })
    .eq("id", userId);

  return error?.message ?? null;
}

async function demoteManagerIfUnassigned(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string | null | undefined
): Promise<string | null> {
  if (!userId) return null;

  const { count, error: countError } = await supabase
    .from("teams")
    .select("id", { count: "exact", head: true })
    .eq("manager_id", userId);

  if (countError) return countError.message;
  if ((count ?? 0) > 0) return null;

  const { error } = await supabase
    .from("profiles")
    .update({ role: "employee", team_id: null })
    .eq("id", userId)
    .eq("role", "manager");

  return error?.message ?? null;
}

async function syncManager(
  supabase: Awaited<ReturnType<typeof createClient>>,
  teamId: string,
  departmentId: Department,
  newManagerId: string | null,
  previousManagerId: string | null | undefined
): Promise<string | null> {
  if (newManagerId) {
    const { data: team } = await supabase
      .from("teams")
      .select("team_lead_id")
      .eq("id", teamId)
      .single();

    const conflict = managerLeadConflict(newManagerId, team?.team_lead_id);
    if (conflict) return conflict;

    const candidateError = await validateManagerCandidate(
      supabase,
      newManagerId,
      departmentId
    );
    if (candidateError) return candidateError;

    const promoteError = await promoteToManager(
      supabase,
      newManagerId,
      departmentId
    );
    if (promoteError) return promoteError;
  }

  if (previousManagerId && previousManagerId !== newManagerId) {
    return demoteManagerIfUnassigned(supabase, previousManagerId);
  }

  return null;
}

async function validateManager(
  supabase: Awaited<ReturnType<typeof createClient>>,
  managerId: string,
  departmentId: Department
) {
  return validateManagerCandidate(supabase, managerId, departmentId);
}

async function syncTeamLead(
  supabase: Awaited<ReturnType<typeof createClient>>,
  teamId: string,
  departmentId: Department,
  newLeadId: string | null,
  previousLeadId: string | null
) {
  if (previousLeadId && previousLeadId !== newLeadId) {
    await supabase
      .from("profiles")
      .update({ role: "employee" })
      .eq("id", previousLeadId)
      .eq("role", "team_lead");
  }

  if (!newLeadId) {
    await supabase
      .from("teams")
      .update({ team_lead_id: null })
      .eq("id", teamId);
    return null;
  }

  const { data: team } = await supabase
    .from("teams")
    .select("manager_id")
    .eq("id", teamId)
    .single();

  const conflict = managerLeadConflict(team?.manager_id, newLeadId);
  if (conflict) return conflict;

  const { data: candidate } = await supabase
    .from("profiles")
    .select("id, role, department_id, team_id, status")
    .eq("id", newLeadId)
    .maybeSingle();

  if (!candidate || candidate.status !== "active") {
    return "Team lead must be an active member of the organization.";
  }

  if (candidate.role === "intern") {
    return "Interns cannot be team leads.";
  }

  if (candidate.role !== "employee" && candidate.role !== "team_lead") {
    return "Only employees can be promoted to team lead.";
  }

  if (
    candidate.department_id &&
    candidate.department_id !== departmentId
  ) {
    return "Team lead must belong to the same department as the team.";
  }

  const { data: otherTeam } = await supabase
    .from("teams")
    .select("id")
    .eq("team_lead_id", newLeadId)
    .neq("id", teamId)
    .maybeSingle();

  if (otherTeam) {
    return "This person is already the team lead of another team.";
  }

  await supabase
    .from("teams")
    .update({ team_lead_id: null })
    .eq("team_lead_id", newLeadId)
    .neq("id", teamId);

  await supabase
    .from("profiles")
    .update({
      role: "team_lead",
      team_id: teamId,
      department_id: departmentId,
    })
    .eq("id", newLeadId);

  await supabase
    .from("teams")
    .update({ team_lead_id: newLeadId })
    .eq("id", teamId);

  return null;
}

async function assignMemberToTeam(
  supabase: Awaited<ReturnType<typeof createClient>>,
  teamId: string,
  departmentId: Department,
  userId: string
): Promise<string | null> {
  const { data: user } = await supabase
    .from("profiles")
    .select("id, role, department_id")
    .eq("id", userId)
    .single();

  if (!user) return "Member not found.";

  if (
    user.role !== "employee" &&
    user.role !== "intern" &&
    user.role !== "team_lead"
  ) {
    return "Only employees, interns, and team leads can be assigned to a team.";
  }

  if (user.department_id && user.department_id !== departmentId) {
    return "Member must belong to the same department as the team.";
  }

  if (user.role === "team_lead") {
    const { error: clearLeadError } = await supabase
      .from("teams")
      .update({ team_lead_id: null })
      .eq("team_lead_id", userId);

    if (clearLeadError) return clearLeadError.message;

    const { error: demoteError } = await supabase
      .from("profiles")
      .update({
        role: "employee",
        team_id: teamId,
        department_id: departmentId,
      })
      .eq("id", userId);

    return demoteError?.message ?? null;
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      team_id: teamId,
      department_id: departmentId,
    })
    .eq("id", userId);

  return error?.message ?? null;
}

export async function createTeam(input: {
  name: string;
  departmentId: Department;
  managerId?: string | null;
  teamLeadId?: string | null;
  memberIds?: string[];
}) {
  const auth = await requireAdmin();
  if (auth.error) return { error: auth.error };

  const name = input.name.trim();
  if (!name) return { error: "Team name is required." };

  const supabase = await createClient();

  const leadershipConflict = managerLeadConflict(
    input.managerId,
    input.teamLeadId
  );
  if (leadershipConflict) return { error: leadershipConflict };

  if (input.managerId) {
    const managerError = await validateManager(
      supabase,
      input.managerId,
      input.departmentId
    );
    if (managerError) return { error: managerError };
  }

  const { data: team, error } = await supabase
    .from("teams")
    .insert({
      name,
      department_id: input.departmentId,
      team_type: "other",
      manager_id: input.managerId ?? null,
      created_by: auth.profile!.id,
      team_lead_id: null,
    })
    .select("id, team_lead_id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: "A team with this name already exists in the department." };
    }
    return { error: error.message };
  }

  if (input.managerId) {
    const managerSyncError = await syncManager(
      supabase,
      team.id,
      input.departmentId,
      input.managerId,
      null
    );
    if (managerSyncError) {
      await supabase.from("teams").delete().eq("id", team.id);
      return { error: managerSyncError };
    }
  }

  const leadId = input.teamLeadId ?? null;

  if (leadId) {
    const leadError = await syncTeamLead(
      supabase,
      team.id,
      input.departmentId,
      leadId,
      null
    );
    if (leadError) {
      await supabase.from("teams").delete().eq("id", team.id);
      return { error: leadError };
    }
  }

  const memberIds = [...new Set(input.memberIds ?? [])].filter(
    (id) => id !== leadId
  );

  for (const memberId of memberIds) {
    const memberError = await assignMemberToTeam(
      supabase,
      team.id,
      input.departmentId,
      memberId
    );
    if (memberError) {
      await supabase.from("teams").delete().eq("id", team.id);
      return { error: memberError };
    }
  }

  revalidateTeamPaths();
  revalidatePath("/admin/users");
  return { success: true, teamId: team.id };
}

export async function updateTeam(input: {
  teamId: string;
  name?: string;
  managerId?: string | null;
  teamLeadId?: string | null;
}) {
  const profile = await getProfile();
  if (!profile) return { error: "Unauthorized" };

  const supabase = await createClient();
  const access = await getTeamIfManageable(supabase, input.teamId, profile);
  if (access.error || !access.team) return { error: access.error ?? "Team not found." };

  const existing = access.team;

  if (profile.role === "manager") {
    if (
      input.name !== undefined ||
      input.managerId !== undefined
    ) {
      return { error: "Managers can only update team lead and roster assignments." };
    }
    if (input.teamLeadId === undefined) {
      return { error: "No changes to save." };
    }

    const leadershipConflict = managerLeadConflict(
      existing.manager_id,
      input.teamLeadId
    );
    if (leadershipConflict) return { error: leadershipConflict };

    const { error: rpcError } = await supabase.rpc("manager_set_team_lead", {
      p_team_id: input.teamId,
      p_profile_id: input.teamLeadId,
    });

    if (rpcError) return { error: rpcError.message };

    revalidateTeamPaths();
    return { success: true };
  }

  const nextManagerId =
    input.managerId !== undefined ? input.managerId : existing.manager_id;
  const nextTeamLeadId =
    input.teamLeadId !== undefined ? input.teamLeadId : existing.team_lead_id;

  const leadershipConflict = managerLeadConflict(
    nextManagerId,
    nextTeamLeadId
  );
  if (leadershipConflict) return { error: leadershipConflict };

  // Clear team lead on the row before assigning that person as manager.
  if (
    input.managerId !== undefined &&
    input.managerId &&
    input.managerId === existing.team_lead_id
  ) {
    const clearLeadError = await syncTeamLead(
      supabase,
      input.teamId,
      existing.department_id,
      null,
      existing.team_lead_id
    );
    if (clearLeadError) return { error: clearLeadError };
    existing.team_lead_id = null;
  }

  if (input.teamLeadId !== undefined) {
    const leadError = await syncTeamLead(
      supabase,
      input.teamId,
      existing.department_id,
      input.teamLeadId,
      existing.team_lead_id
    );
    if (leadError) return { error: leadError };

    if (input.teamLeadId === null) {
      existing.team_lead_id = null;
    } else {
      existing.team_lead_id = input.teamLeadId;
    }
  }

  const updates: TeamUpdate = {};

  if (input.name !== undefined) {
    const name = input.name.trim();
    if (!name) return { error: "Team name is required." };
    updates.name = name;
  }

  if (input.managerId !== undefined) {
    const nextManagerId = input.managerId;
    const previousManagerId = existing.manager_id;

    if (nextManagerId !== previousManagerId) {
      if (nextManagerId) {
        const candidateError = await validateManagerCandidate(
          supabase,
          nextManagerId,
          existing.department_id
        );
        if (candidateError) return { error: candidateError };
      }

      updates.manager_id = nextManagerId;
    }
  }

  if (Object.keys(updates).length > 0) {
    const { error } = await supabase
      .from("teams")
      .update(updates)
      .eq("id", input.teamId);

    if (error) {
      if (error.code === "23505") {
        return { error: "A team with this name already exists in the department." };
      }
      if (error.code === "23514") {
        return { error: MANAGER_LEAD_EXCLUSIVE_MESSAGE };
      }
      return { error: error.message };
    }
  }

  if (input.managerId !== undefined) {
    const managerSyncError = await syncManager(
      supabase,
      input.teamId,
      existing.department_id,
      input.managerId,
      existing.manager_id
    );
    if (managerSyncError) return { error: managerSyncError };
  }

  revalidateTeamPaths();
  return { success: true };
}

async function releaseTeamMembers(
  supabase: Awaited<ReturnType<typeof createClient>>,
  teamId: string
): Promise<string | null> {
  const { error: demoteError } = await supabase
    .from("profiles")
    .update({ role: "employee" })
    .eq("team_id", teamId)
    .eq("role", "team_lead");
  if (demoteError) return demoteError.message;

  const { error: clearLeadError } = await supabase
    .from("teams")
    .update({ team_lead_id: null })
    .eq("id", teamId);
  if (clearLeadError) return clearLeadError.message;

  const { error: clearMembersError } = await supabase
    .from("profiles")
    .update({ team_id: null })
    .eq("team_id", teamId)
    .in("role", ["employee", "intern"]);
  if (clearMembersError) return clearMembersError.message;

  return null;
}

export async function deleteTeam(teamId: string) {
  const auth = await requireAdmin();
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { data: team } = await supabase
    .from("teams")
    .select("id, team_lead_id, manager_id")
    .eq("id", teamId)
    .single();

  if (!team) return { error: "Team not found." };

  const releaseError = await releaseTeamMembers(supabase, teamId);

  if (releaseError) return { error: releaseError };

  const { count: pendingInviteCount } = await supabase
    .from("invitations")
    .select("id", { count: "exact", head: true })
    .eq("team_id", teamId)
    .is("accepted_at", null);

  if (pendingInviteCount && pendingInviteCount > 0) {
    const { error: revokeError } = await supabase
      .from("invitations")
      .delete()
      .eq("team_id", teamId)
      .is("accepted_at", null);

    if (revokeError) return { error: revokeError.message };
  }

  const { error: clearInviteRefsError } = await supabase
    .from("invitations")
    .update({ team_id: null })
    .eq("team_id", teamId);

  if (clearInviteRefsError) {
    return {
      error:
        "Could not clear invitation references to this team. Run the latest database migration (supabase db push) and try again.",
    };
  }

  const { error } = await supabase.from("teams").delete().eq("id", teamId);
  if (error) return { error: error.message };

  const demoteError = await demoteManagerIfUnassigned(supabase, team.manager_id);
  if (demoteError) return { error: demoteError };

  revalidatePath("/admin/invites");
  revalidatePath("/admin/users");
  revalidateTeamPaths();
  return { success: true };
}

export async function unassignTeamMember(userId: string) {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") {
    return { error: "Unauthorized" };
  }

  const supabase = await createClient();
  const { data: user } = await supabase
    .from("profiles")
    .select("id, role, team_id")
    .eq("id", userId)
    .single();

  if (!user) return { error: "Member not found." };
  if (!user.team_id) return { error: "This member is not on a team." };

  if (user.role === "team_lead") {
    await supabase
      .from("teams")
      .update({ team_lead_id: null })
      .eq("team_lead_id", userId);

    const { error } = await supabase
      .from("profiles")
      .update({ role: "employee", team_id: null })
      .eq("id", userId);

    if (error) return { error: error.message };
  } else if (user.role === "employee" || user.role === "intern") {
    const { error } = await supabase
      .from("profiles")
      .update({ team_id: null })
      .eq("id", userId);

    if (error) return { error: error.message };
  } else {
    return { error: "Only employees, interns, and team leads can be unassigned from a team." };
  }

  revalidateTeamPaths();
  revalidatePath("/admin/users");
  return { success: true };
}

export async function assignTeamMember(input: {
  userId: string;
  teamId: string;
}) {
  const profile = await getProfile();
  if (!profile) return { error: "Unauthorized" };

  const supabase = await createClient();
  const access = await getTeamIfManageable(supabase, input.teamId, profile);
  if (access.error) return { error: access.error };

  if (profile.role === "manager") {
    const { error } = await supabase.rpc("manager_assign_to_team", {
      p_team_id: input.teamId,
      p_profile_id: input.userId,
    });
    if (error) return { error: error.message };
    revalidateTeamPaths();
    return { success: true };
  }

  const team = access.team!;
  const memberError = await assignMemberToTeam(
    supabase,
    input.teamId,
    team.department_id,
    input.userId
  );

  if (memberError) return { error: memberError };

  revalidateTeamPaths();
  revalidatePath("/admin/users");
  return { success: true };
}

export async function removeTeamMember(input: {
  userId: string;
  moveToTeamId: string;
}) {
  const profile = await getProfile();
  if (!profile) return { error: "Unauthorized" };

  const supabase = await createClient();

  if (profile.role === "manager") {
    const { error } = await supabase.rpc("manager_move_member", {
      p_profile_id: input.userId,
      p_to_team_id: input.moveToTeamId,
    });
    if (error) return { error: error.message };
    revalidateTeamPaths();
    return { success: true };
  }

  if (profile.role !== "admin") {
    return { error: "Unauthorized" };
  }

  return assignTeamMember({
    userId: input.userId,
    teamId: input.moveToTeamId,
  });
}

export async function setTeamLead(input: {
  teamId: string;
  teamLeadId: string | null;
}) {
  return updateTeam({
    teamId: input.teamId,
    teamLeadId: input.teamLeadId,
  });
}

export async function promoteToTeamLead(input: {
  teamId: string;
  userId: string;
}) {
  return setTeamLead({ teamId: input.teamId, teamLeadId: input.userId });
}

export async function demoteTeamLead(input: { teamId: string }) {
  return setTeamLead({ teamId: input.teamId, teamLeadId: null });
}
