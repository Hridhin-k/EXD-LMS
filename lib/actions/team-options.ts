"use server";

import { getProfile } from "@/lib/auth/get-profile";
import {
  getDepartmentLeadCandidatesForCreate,
  getDepartmentManagerCandidates,
  getDepartmentMembersForTeamAssign,
  getDepartmentTeamsForMove,
  getManagersForTeamManage,
  getTeamLeadCandidatesForTeam,
  getTeamWithDetailsById,
  getTeams,
} from "@/lib/data/queries";
import type { Department } from "@/lib/types/database";

export async function fetchTeamWithDetails(teamId: string) {
  return getTeamWithDetailsById(teamId);
}

export async function fetchTeamFormOptions(departmentId: Department) {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") {
    return {
      managers: [],
      teams: [],
      leadCandidates: [],
      assignableMembers: [],
      error: "Unauthorized",
    };
  }

  try {
    const [managers, teams, leadCandidates, assignableMembers] =
      await Promise.all([
        getDepartmentManagerCandidates(departmentId),
        getTeams(departmentId),
        getDepartmentLeadCandidatesForCreate(departmentId),
        getDepartmentMembersForTeamAssign(departmentId),
      ]);

    return { managers, teams, leadCandidates, assignableMembers };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not load team options.";
    return {
      managers: [],
      teams: [],
      leadCandidates: [],
      assignableMembers: [],
      error: message,
    };
  }
}

export async function fetchInviteTeamOptions(departmentId: Department) {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") {
    return { teams: [], error: "Unauthorized" };
  }

  try {
    const teams = await getTeams(departmentId);
    return { teams };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not load teams.";
    return { teams: [], error: message };
  }
}

export async function fetchTeamManageOptions(
  departmentId: Department,
  teamId: string,
  currentManagerId: string
) {
  const [managers, leadCandidates, assignableMembers, teams] =
    await Promise.all([
      getManagersForTeamManage(departmentId, currentManagerId),
      getTeamLeadCandidatesForTeam(departmentId, teamId),
      getDepartmentMembersForTeamAssign(departmentId, teamId),
      getDepartmentTeamsForMove(departmentId, teamId),
    ]);

  return { managers, leadCandidates, assignableMembers, teams };
}

export async function fetchManagerTeamOptions(
  departmentId: Department,
  teamId: string
) {
  const profile = await getProfile();
  if (!profile || profile.role !== "manager") {
    return { leadCandidates: [], assignableMembers: [], teams: [] };
  }

  const [leadCandidates, assignableMembers, managedTeams] = await Promise.all([
    getTeamLeadCandidatesForTeam(departmentId, teamId),
    getDepartmentMembersForTeamAssign(departmentId, teamId),
    getTeams(departmentId, profile.id),
  ]);

  const teams = managedTeams
    .filter((t) => t.id !== teamId)
    .map((t) => ({ id: t.id, name: t.name }));

  return { leadCandidates, assignableMembers, teams };
}
