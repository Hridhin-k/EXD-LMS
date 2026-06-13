import { ROLE_RANK } from "@/lib/constants";
import type { Profile, UserRole } from "@/lib/types/database";

export const REVIEWER_ROLES: UserRole[] = ["admin", "manager", "team_lead"];

export const ROLE_ROUTE_PREFIX: Record<UserRole, string> = {
  admin: "/admin",
  manager: "/manager",
  team_lead: "/team-lead",
  employee: "/employee",
  intern: "/employee",
};

export function isReviewer(role: UserRole) {
  return REVIEWER_ROLES.includes(role);
}

export function canAccessRoute(role: UserRole, pathname: string) {
  if (pathname.startsWith("/admin")) return role === "admin";
  if (pathname.startsWith("/manager")) return role === "manager";
  if (pathname.startsWith("/team-lead")) return role === "team_lead";
  if (pathname.startsWith("/employee")) {
    return role === "employee" || role === "intern";
  }
  return true;
}

/** Mirrors DB in_management_scope for UI hints (team lead + self). */
export function inManagementScope(
  actor: Pick<Profile, "id" | "role" | "team_id">,
  target: Pick<Profile, "id" | "role" | "team_id">,
  managedTeamIds?: string[]
) {
  if (actor.id === target.id) return true;
  if (ROLE_RANK[actor.role] >= ROLE_RANK[target.role]) return false;

  if (actor.role === "admin") return true;

  if (actor.role === "team_lead") {
    return (
      actor.team_id != null &&
      actor.team_id === target.team_id &&
      (target.role === "employee" || target.role === "intern")
    );
  }

  if (actor.role === "manager" && managedTeamIds?.length) {
    return (
      target.team_id != null &&
      managedTeamIds.includes(target.team_id) &&
      (target.role === "employee" ||
        target.role === "intern" ||
        target.role === "team_lead")
    );
  }

  return false;
}

/** Mirrors DB can_approve_leave for UI visibility. */
export function canApproveLeave(
  reviewer: Pick<Profile, "id" | "role" | "team_id">,
  applicant: Pick<Profile, "id" | "role" | "team_id">,
  managedTeamIds?: string[]
) {
  if (reviewer.id === applicant.id) return false;

  if (applicant.role === "employee" || applicant.role === "intern") {
    return (
      REVIEWER_ROLES.includes(reviewer.role) &&
      inManagementScope(reviewer, applicant, managedTeamIds)
    );
  }

  if (applicant.role === "team_lead") {
    return (
      (reviewer.role === "admin" || reviewer.role === "manager") &&
      inManagementScope(reviewer, applicant, managedTeamIds)
    );
  }

  if (applicant.role === "manager") {
    return reviewer.role === "admin";
  }

  return false;
}

export function canMarkLateFor(
  actor: Pick<Profile, "id" | "role" | "team_id">,
  target: Pick<Profile, "id" | "role" | "team_id">,
  managedTeamIds?: string[]
) {
  if (actor.id === target.id) return true;
  return inManagementScope(actor, target, managedTeamIds);
}

export function canManageTeams(role: UserRole) {
  return role === "admin" || role === "manager";
}

export function canManageAllUsers(role: UserRole) {
  return role === "admin";
}
