import { DEPARTMENT_ROLES } from "@/lib/constants";
import type { Profile, UserRole } from "@/lib/types/database";

export type RoleCounts = {
  managers: number;
  teamLeads: number;
  employees: number;
  interns: number;
};

export type ProfileRoleLike = Pick<Profile, "role">;

export function isDepartmentMember(role: UserRole) {
  return DEPARTMENT_ROLES.includes(role as (typeof DEPARTMENT_ROLES)[number]);
}

export function countRoles(profiles: ProfileRoleLike[]): RoleCounts {
  return {
    managers: profiles.filter((p) => p.role === "manager").length,
    teamLeads: profiles.filter((p) => p.role === "team_lead").length,
    employees: profiles.filter((p) => p.role === "employee").length,
    interns: profiles.filter((p) => p.role === "intern").length,
  };
}

/** Headcount always equals the sum of role buckets. */
export function headcountFromRoles(counts: RoleCounts): number {
  return (
    counts.managers + counts.teamLeads + counts.employees + counts.interns
  );
}

/** Department / org breakdown — omits roles with a zero count. */
export function formatRoleBreakdown(counts: RoleCounts): string {
  const parts: string[] = [];

  if (counts.managers > 0) {
    parts.push(`${counts.managers} manager${counts.managers === 1 ? "" : "s"}`);
  }
  if (counts.teamLeads > 0) {
    parts.push(
      `${counts.teamLeads} team lead${counts.teamLeads === 1 ? "" : "s"}`
    );
  }
  parts.push(
    `${counts.employees} employee${counts.employees === 1 ? "" : "s"}`
  );
  parts.push(`${counts.interns} intern${counts.interns === 1 ? "" : "s"}`);

  return parts.join(" · ");
}

/** Team / manager scope — direct reports only (no managers). */
export function formatScopeBreakdown(counts: RoleCounts): string {
  const parts: string[] = [];

  if (counts.teamLeads > 0) {
    parts.push(
      `${counts.teamLeads} team lead${counts.teamLeads === 1 ? "" : "s"}`
    );
  }
  if (counts.employees > 0) {
    parts.push(
      `${counts.employees} employee${counts.employees === 1 ? "" : "s"}`
    );
  }
  if (counts.interns > 0) {
    parts.push(`${counts.interns} intern${counts.interns === 1 ? "" : "s"}`);
  }

  return parts.join(" · ");
}
