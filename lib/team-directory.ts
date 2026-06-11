import { DEPARTMENTS, ROLES } from "@/lib/constants";
import type { CompanyWing, UserRole } from "@/lib/types/database";
export type TeamDirectorySort = "name-asc" | "role-leadership" | "newest";
export type TeamDirectoryDepartment = CompanyWing | "all";

export interface TeamDirectoryParams {
  q?: string;
  department: TeamDirectoryDepartment;
  sort: TeamDirectorySort;
}

export const ROLE_RANK: Record<UserRole, number> = {
  admin: 0,
  manager: 1,
  employee: 2,
  intern: 3,
};

export function parseTeamDirectorySearchParams(raw: {
  q?: string;
  department?: string;
  sort?: string;
}): TeamDirectoryParams {
  const department: TeamDirectoryDepartment =
    raw.department === "development" || raw.department === "marketing"
      ? raw.department
      : "all";

  const sort: TeamDirectorySort =
    raw.sort === "role-leadership" || raw.sort === "newest"
      ? raw.sort
      : "name-asc";

  const q = raw.q?.trim();
  return {
    q: q || undefined,
    department,
    sort,
  };
}

export function buildTeamDirectoryUrl(params: TeamDirectoryParams): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.department !== "all") sp.set("department", params.department);
  if (params.sort !== "name-asc") sp.set("sort", params.sort);
  const query = sp.toString();
  return `/admin/users${query ? `?${query}` : ""}`;
}

export function matchingRolesForQuery(q: string): UserRole[] {
  const lower = q.toLowerCase();
  return ROLES.filter(
    (r) =>
      r.value.includes(lower) || r.label.toLowerCase().includes(lower)
  ).map((r) => r.value);
}

export function matchingDepartmentsForQuery(q: string): CompanyWing[] {
  const lower = q.toLowerCase();
  return DEPARTMENTS.filter(
    (d) =>
      d.value.includes(lower) || d.label.toLowerCase().includes(lower)
  ).map((d) => d.value);
}

/** Build Supabase .or() filter clauses for text search (name, email, role, department). */
export function buildProfileSearchOrFilter(q: string): string {
  const term = `%${q.replace(/[%_]/g, "")}%`;
  const clauses = [
    `full_name.ilike.${term}`,
    `email.ilike.${term}`,
  ];

  for (const role of matchingRolesForQuery(q)) {
    clauses.push(`role.eq.${role}`);
  }
  for (const wing of matchingDepartmentsForQuery(q)) {
    clauses.push(`wing.eq.${wing}`);
  }

  return clauses.join(",");
}
