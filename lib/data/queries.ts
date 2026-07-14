import { createClient } from "@/lib/supabase/server";
import {
  countRoles,
  headcountFromRoles,
  isDepartmentMember,
  type RoleCounts,
} from "@/lib/utils/role-counts";
import {
  buildProfileSearchOrFilter,
  ROLE_RANK,
  type TeamDirectoryParams,
} from "@/lib/team-directory";
import type {
  Department,
  EmployeeSummary,
  Invitation,
  LateArrival,
  LeaveBalance,
  LeaveRequest,
  Profile,
  RequestStatus,
  Team,
  TeamPerson,
  AssignableTeamMember,
  TeamWithDetails,
} from "@/lib/types/database";

export async function getLeaveBalance(
  employeeId: string
): Promise<LeaveBalance | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("leave_balances")
    .select("*")
    .eq("employee_id", employeeId)
    .single();
  return data as LeaveBalance | null;
}

export async function getMyLeaveRequests(
  employeeId: string
): Promise<LeaveRequest[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("leave_requests")
    .select("*")
    .eq("employee_id", employeeId)
    .order("created_at", { ascending: false });
  return (data as LeaveRequest[]) ?? [];
}

export async function getMyLateArrivals(
  employeeId: string
): Promise<LateArrival[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("late_arrivals")
    .select("*")
    .eq("employee_id", employeeId)
    .order("date", { ascending: false });
  return (data as LateArrival[]) ?? [];
}

export async function getPendingLeaveRequests(
  departmentId?: Department | null
): Promise<(LeaveRequest & { employee: EmployeeSummary })[]> {
  const supabase = await createClient();
  const { data: requests } = await supabase
    .from("leave_requests")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (!requests?.length) return [];

  const employeeIds = [...new Set(requests.map((r) => r.employee_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, department_id")
    .in("id", employeeIds);

  const profileMap = new Map(
    (
      profiles as (EmployeeSummary & { id: string })[] | null
    )?.map((p) => [p.id, p]) ?? []
  );

  const mapped = (requests as LeaveRequest[]).map((r) => ({
    ...r,
    employee: profileMap.get(r.employee_id) ?? {
      full_name: "Unknown",
      email: "",
      department_id: null,
    },
  }));

  if (!departmentId) return mapped;
  return mapped.filter((r) => r.employee.department_id === departmentId);
}

export async function getAllLeaveRequests(
  status?: RequestStatus
): Promise<LeaveRequest[]> {
  const supabase = await createClient();
  let query = supabase
    .from("leave_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data } = await query;
  return (data as LeaveRequest[]) ?? [];
}

export async function getLateArrivalsWithEmployees(): Promise<
  (LateArrival & { employee: EmployeeSummary })[]
> {
  const supabase = await createClient();
  const { data: arrivals } = await supabase
    .from("late_arrivals")
    .select("*")
    .order("date", { ascending: false })
    .limit(100);

  if (!arrivals?.length) return [];

  const employeeIds = [...new Set(arrivals.map((a) => a.employee_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, department_id")
    .in("id", employeeIds);

  const profileMap = new Map(
    (
      profiles as (EmployeeSummary & { id: string })[] | null
    )?.map((p) => [p.id, p]) ?? []
  );

  return (arrivals as LateArrival[]).map((a) => ({
    ...a,
    employee: profileMap.get(a.employee_id) ?? {
      full_name: "Unknown",
      email: "",
      department_id: null,
    },
  }));
}

export async function getInvitations(): Promise<Invitation[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invitations")
    .select("*")
    .order("invited_at", { ascending: false });
  return (data as Invitation[]) ?? [];
}

export async function getAllProfiles(): Promise<Profile[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name", { ascending: true });
  return (data as Profile[]) ?? [];
}

export async function getTeamProfilesCount(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function searchTeamProfiles(
  filters: TeamDirectoryParams
): Promise<{ profiles: Profile[]; filteredCount: number }> {
  const supabase = await createClient();

  let query = supabase.from("profiles").select("*", { count: "exact" });

  if (filters.department !== "all") {
    query = query.eq("department_id", filters.department);
  }

  if (filters.q) {
    query = query.or(buildProfileSearchOrFilter(filters.q));
  }

  if (filters.sort === "newest") {
    query = query.order("created_at", { ascending: false });
  } else {
    query = query.order("full_name", { ascending: true });
  }

  const { data, count, error } = await query;
  if (error) throw new Error(error.message);

  let profiles = (data as Profile[]) ?? [];

  if (filters.sort === "role-leadership") {
    profiles = [...profiles].sort(
      (a, b) =>
        ROLE_RANK[a.role] - ROLE_RANK[b.role] ||
        a.full_name.localeCompare(b.full_name)
    );
  }

  return {
    profiles,
    filteredCount: count ?? profiles.length,
  };
}

export type DepartmentMetrics = RoleCounts & {
  headcount: number;
  leavesThisMonth: number;
  approvedLeaves: number;
  lateArrivals: number;
  pendingApprovals: number;
};

function buildEmptyDepartmentMetrics(): DepartmentMetrics {
  return {
    headcount: 0,
    managers: 0,
    teamLeads: 0,
    interns: 0,
    employees: 0,
    leavesThisMonth: 0,
    approvedLeaves: 0,
    lateArrivals: 0,
    pendingApprovals: 0,
  };
}

export async function getDepartmentMetrics(departmentId?: Department | null) {
  const supabase = await createClient();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, role, department_id, status")
    .eq("status", "active");

  const allProfiles = (profiles as Profile[]) ?? [];
  const deptProfiles = departmentId
    ? allProfiles.filter((p) => p.department_id === departmentId)
    : allProfiles;

  const members = deptProfiles.filter((p) => isDepartmentMember(p.role));
  const roleCounts = countRoles(members);
  const memberIds = members.map((p) => p.id);

  if (memberIds.length === 0) {
    return buildEmptyDepartmentMetrics();
  }

  const [{ data: leaves }, { data: lates }, { data: pending }] =
    await Promise.all([
      supabase
        .from("leave_requests")
        .select("id, status, employee_id")
        .gte("created_at", monthStart)
        .in("employee_id", memberIds),
      supabase
        .from("late_arrivals")
        .select("id, employee_id")
        .gte("date", monthStart)
        .in("employee_id", memberIds),
      supabase
        .from("leave_requests")
        .select("id, employee_id")
        .eq("status", "pending")
        .in("employee_id", memberIds),
    ]);

  return {
    ...roleCounts,
    headcount: headcountFromRoles(roleCounts),
    leavesThisMonth: leaves?.length ?? 0,
    approvedLeaves:
      (leaves as LeaveRequest[])?.filter((l) => l.status === "approved")
        .length ?? 0,
    lateArrivals: lates?.length ?? 0,
    pendingApprovals: pending?.length ?? 0,
  };
}

export type ScopeMetrics = RoleCounts & {
  headcount: number;
  leavesThisMonth: number;
  approvedLeaves: number;
  lateArrivals: number;
  pendingApprovals: number;
};

const EMPTY_SCOPE_METRICS: ScopeMetrics = {
  headcount: 0,
  managers: 0,
  teamLeads: 0,
  interns: 0,
  employees: 0,
  leavesThisMonth: 0,
  approvedLeaves: 0,
  lateArrivals: 0,
  pendingApprovals: 0,
};

async function getScopeMetricsForMemberIds(
  memberIds: string[]
): Promise<ScopeMetrics> {
  if (memberIds.length === 0) return EMPTY_SCOPE_METRICS;

  const supabase = await createClient();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, role")
    .in("id", memberIds)
    .eq("status", "active");

  const activeProfiles = (profiles as Pick<Profile, "id" | "role">[]) ?? [];
  const activeIds = activeProfiles.map((p) => p.id);

  if (activeIds.length === 0) return EMPTY_SCOPE_METRICS;

  const [{ data: leaves }, { data: lates }, { data: pending }] =
    await Promise.all([
      supabase
        .from("leave_requests")
        .select("id, status, employee_id")
        .gte("created_at", monthStart)
        .in("employee_id", activeIds),
      supabase
        .from("late_arrivals")
        .select("id, employee_id")
        .gte("date", monthStart)
        .in("employee_id", activeIds),
      supabase
        .from("leave_requests")
        .select("id, employee_id")
        .eq("status", "pending")
        .in("employee_id", activeIds),
    ]);

  const roleCounts = countRoles(activeProfiles);

  return {
    ...roleCounts,
    headcount: headcountFromRoles(roleCounts),
    leavesThisMonth: leaves?.length ?? 0,
    approvedLeaves:
      (leaves as LeaveRequest[])?.filter((l) => l.status === "approved")
        .length ?? 0,
    lateArrivals: lates?.length ?? 0,
    pendingApprovals: pending?.length ?? 0,
  };
}

export async function getTeamMemberIds(
  teamId: string,
  roles: Profile["role"][] = ["employee", "intern", "team_lead"]
): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("team_id", teamId)
    .in("role", roles)
    .eq("status", "active");

  return (data ?? []).map((p) => p.id);
}

export async function getManagedMemberIds(managerId: string): Promise<string[]> {
  const teams = await getTeams(null, managerId);
  const teamIds = teams.map((t) => t.id);
  const leadIds = teams
    .map((t) => t.team_lead_id)
    .filter((id): id is string => Boolean(id));

  if (teamIds.length === 0) return [...new Set(leadIds)];

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .in("team_id", teamIds)
    .in("role", ["employee", "intern", "team_lead"])
    .eq("status", "active");

  const ids = new Set([
    ...(data ?? []).map((p) => p.id),
    ...leadIds,
  ]);
  ids.delete(managerId);
  return [...ids];
}

export async function getTeamMetrics(teamId: string): Promise<ScopeMetrics> {
  const memberIds = await getTeamMemberIds(teamId);
  return getScopeMetricsForMemberIds(memberIds);
}

export async function getManagedMetrics(managerId: string): Promise<ScopeMetrics> {
  const memberIds = await getManagedMemberIds(managerId);
  return getScopeMetricsForMemberIds(memberIds);
}

export async function getTeamRoster(teamId: string): Promise<TeamPerson[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
      .select("id, full_name, email, role, department_id")
    .eq("team_id", teamId)
    .in("role", ["employee", "intern"])
    .eq("status", "active")
    .order("full_name", { ascending: true });

  return ((data as Profile[]) ?? []).map(toTeamPerson);
}

export async function getTeamById(teamId: string): Promise<Team | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("teams")
    .select("*")
    .eq("id", teamId)
    .maybeSingle();

  return (data as Team | null) ?? null;
}

export async function getMarkLateEligibleMembers(
  profile: Pick<Profile, "id" | "role" | "team_id">
): Promise<TeamPerson[]> {
  if (profile.role === "admin") {
    const supabase = await createClient();
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, department_id")
      .in("role", ["manager", "team_lead", "employee", "intern"])
      .eq("status", "active")
      .neq("id", profile.id)
      .order("full_name", { ascending: true });

    return ((data as Profile[]) ?? []).map(toTeamPerson);
  }

  if (profile.role === "team_lead" && profile.team_id) {
    return getTeamRoster(profile.team_id);
  }

  if (profile.role === "manager") {
    const teams = await getTeams(null, profile.id);
    const teamIds = teams.map((t) => t.id);
    if (teamIds.length === 0) return [];

    const supabase = await createClient();
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, department_id")
      .in("team_id", teamIds)
      .in("role", ["employee", "intern", "team_lead"])
      .eq("status", "active")
      .neq("id", profile.id)
      .order("full_name", { ascending: true });

    return ((data as Profile[]) ?? []).map(toTeamPerson);
  }

  return [];
}

export async function getPendingLeaveRequestsForScope(
  profile: Pick<Profile, "id" | "role" | "team_id">
): Promise<(LeaveRequest & { employee: EmployeeSummary })[]> {
  const pending = await getPendingLeaveRequests();

  if (profile.role === "admin") return pending;

  if (profile.role === "team_lead" && profile.team_id) {
    const ids = new Set(await getTeamMemberIds(profile.team_id));
    return pending.filter((r) => ids.has(r.employee_id));
  }

  if (profile.role === "manager") {
    const ids = new Set(await getManagedMemberIds(profile.id));
    return pending.filter((r) => ids.has(r.employee_id));
  }

  return [];
}

export function filterLateArrivalsByMemberIds<
  T extends { employee_id: string },
>(arrivals: T[], memberIds: string[]): T[] {
  if (memberIds.length === 0) return [];
  const ids = new Set(memberIds);
  return arrivals.filter((a) => ids.has(a.employee_id));
}

export async function getAnalytics() {
  const supabase = await createClient();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);

  const [
    { data: profiles },
    { data: leaveRequests },
    { data: lateArrivals },
    { data: pending },
  ] = await Promise.all([
    supabase.from("profiles").select("id, role, department_id, status"),
    supabase
      .from("leave_requests")
      .select("id, status, created_at, leave_type")
      .gte("created_at", monthStart),
    supabase
      .from("late_arrivals")
      .select("id, employee_id, date")
      .gte("date", monthStart),
    supabase.from("leave_requests").select("id").eq("status", "pending"),
  ]);

  const allProfiles = (profiles as Profile[]) ?? [];
  const activeMembers = allProfiles.filter(
    (p) => p.status === "active" && isDepartmentMember(p.role)
  );

  const leavesThisMonth = (leaveRequests as LeaveRequest[]) ?? [];
  const approvedThisMonth = leavesThisMonth.filter(
    (l) => l.status === "approved"
  ).length;

  const lateThisMonth = (lateArrivals as LateArrival[]) ?? [];
  const lateByEmployee = lateThisMonth.reduce<Record<string, number>>(
    (acc, a) => {
      acc[a.employee_id] = (acc[a.employee_id] ?? 0) + 1;
      return acc;
    },
    {}
  );

  const [edMetrics, tbaMetrics] = await Promise.all([
    getDepartmentMetrics("explaineddigital"),
    getDepartmentMetrics("the_better_agency"),
  ]);

  return {
    totalStaff: activeMembers.length,
    explaineddigital: edMetrics.headcount,
    theBetterAgency: tbaMetrics.headcount,
    internCount: activeMembers.filter((p) => p.role === "intern").length,
    pendingApprovals: pending?.length ?? 0,
    approvedLeavesThisMonth: approvedThisMonth,
    totalLeavesThisMonth: leavesThisMonth.length,
    lateArrivalsThisMonth: lateThisMonth.length,
    lateByEmployee,
    departmentMetrics: {
      explaineddigital: edMetrics,
      the_better_agency: tbaMetrics,
    },
  };
}

function toTeamPerson(profile: Profile): TeamPerson {
  return {
    id: profile.id,
    full_name: profile.full_name,
    email: profile.email,
    role: profile.role,
    department_id: profile.department_id,
  };
}

export async function getTeams(
  departmentId?: Department | null,
  managerId?: string | null
): Promise<Team[]> {
  const supabase = await createClient();
  let query = supabase.from("teams").select("*").order("name", { ascending: true });

  if (departmentId) {
    query = query.eq("department_id", departmentId);
  }
  if (managerId) {
    query = query.eq("manager_id", managerId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as Team[]) ?? [];
}

export async function getTeamsWithDetails(
  departmentId?: Department | null,
  managerId?: string | null
): Promise<TeamWithDetails[]> {
  const teams = await getTeams(departmentId, managerId);
  if (teams.length === 0) return [];

  const supabase = await createClient();
  const teamIds = teams.map((t) => t.id);
  const profileIds = [
    ...new Set(
      teams.flatMap((t) =>
        [t.manager_id, t.team_lead_id].filter(Boolean) as string[]
      )
    ),
  ];

  let profileQuery = supabase
    .from("profiles")
    .select("id, full_name, email, role, team_id, department_id");

  if (profileIds.length > 0) {
    profileQuery = profileQuery.or(
      `id.in.(${profileIds.join(",")}),team_id.in.(${teamIds.join(",")})`
    );
  } else {
    profileQuery = profileQuery.in("team_id", teamIds);
  }

  const { data: profiles } = await profileQuery;

  const allProfiles = (profiles as Profile[]) ?? [];
  const byId = new Map(allProfiles.map((p) => [p.id, p]));

  return teams.map((team) => {
    const members = allProfiles
      .filter(
        (p) =>
          p.team_id === team.id &&
          (p.role === "employee" || p.role === "intern")
      )
      .map(toTeamPerson);

    const manager = team.manager_id ? byId.get(team.manager_id) : null;
    const leadFromTeam = team.team_lead_id
      ? byId.get(team.team_lead_id)
      : null;
    const leadOnRoster = allProfiles.find(
      (p) => p.team_id === team.id && p.role === "team_lead"
    );
    const leadProfile = leadFromTeam ?? leadOnRoster ?? null;
    const lead = leadProfile ? toTeamPerson(leadProfile) : null;

    return {
      ...team,
      manager: manager
        ? toTeamPerson(manager)
        : {
            id: "",
            full_name: "Unassigned",
            email: "",
            role: "manager" as const,
          },
      team_lead: lead,
      members,
      member_count: headcountFromRoles({
        managers: 0,
        teamLeads: lead ? 1 : 0,
        employees: members.filter((m) => m.role === "employee").length,
        interns: members.filter((m) => m.role === "intern").length,
      }),
    };
  });
}

export async function getTeamWithDetailsById(
  teamId: string
): Promise<TeamWithDetails | null> {
  const teams = await getTeamsWithDetails();
  return teams.find((team) => team.id === teamId) ?? null;
}

export async function getDepartmentManagers(
  departmentId: Department
): Promise<TeamPerson[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("department_id", departmentId)
    .eq("role", "manager")
    .eq("status", "active")
    .order("full_name", { ascending: true });

  return ((data as Profile[]) ?? []).map(toTeamPerson);
}

/** Employees, team leads, and managers who can be assigned to manage a team. */
export async function getDepartmentManagerCandidates(
  departmentId: Department
): Promise<TeamPerson[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("department_id", departmentId)
    .in("role", ["employee", "team_lead", "manager"])
    .eq("status", "active")
    .order("full_name", { ascending: true });

  return ((data as Profile[]) ?? []).map(toTeamPerson);
}

/** Department manager candidates plus the team's current manager when not in that list. */
export async function getManagersForTeamManage(
  departmentId: Department,
  currentManagerId: string | null | undefined
): Promise<TeamPerson[]> {
  const managers = await getDepartmentManagerCandidates(departmentId);
  if (!currentManagerId || managers.some((m) => m.id === currentManagerId)) {
    return managers;
  }

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("id", currentManagerId)
    .maybeSingle();

  if (!current) return managers;

  return [toTeamPerson(current as Profile), ...managers];
}

export async function getAssignableTeamMembers(
  departmentId: Department,
  teamId?: string | null,
  options?: { excludeInternsForLead?: boolean }
): Promise<TeamPerson[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, team_id")
    .eq("department_id", departmentId)
    .in("role", ["employee", "intern", "team_lead"])
    .eq("status", "active")
    .order("full_name", { ascending: true });

  return ((data as Profile[]) ?? [])
    .filter((p) => {
      if (options?.excludeInternsForLead && p.role === "intern") return false;
      return !p.team_id || p.team_id === teamId;
    })
    .map(toTeamPerson);
}

export async function getDepartmentTeamsForMove(
  departmentId: Department,
  excludeTeamId?: string
): Promise<Pick<Team, "id" | "name">[]> {
  const supabase = await createClient();
  let query = supabase
    .from("teams")
    .select("id, name")
    .eq("department_id", departmentId)
    .order("name", { ascending: true });

  if (excludeTeamId) {
    query = query.neq("id", excludeTeamId);
  }

  const { data } = await query;
  return (data as Pick<Team, "id" | "name">[]) ?? [];
}

type AssignableProfileRow = Profile & {
  teams?: { name: string } | { name: string }[] | null;
};

function teamNameFromRow(row: AssignableProfileRow): string | null {
  const teams = row.teams;
  if (!teams) return null;
  if (Array.isArray(teams)) return teams[0]?.name ?? null;
  return teams.name ?? null;
}

export async function getDepartmentMembersForTeamAssign(
  departmentId: Department,
  teamId?: string | null
): Promise<AssignableTeamMember[]> {
  const supabase = await createClient();

  const [
    { data: byDepartment, error: departmentError },
    { data: departmentTeams, error: teamsError },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, role, team_id, teams!profiles_team_id_fkey(name)")
      .eq("department_id", departmentId)
      .in("role", ["employee", "intern", "team_lead"])
      .eq("status", "active"),
    supabase.from("teams").select("id").eq("department_id", departmentId),
  ]);

  if (departmentError) throw new Error(departmentError.message);
  if (teamsError) throw new Error(teamsError.message);

  const roster = new Map<string, AssignableProfileRow>();

  for (const profile of (byDepartment as AssignableProfileRow[]) ?? []) {
    roster.set(profile.id, profile);
  }

  const teamIds = (departmentTeams ?? []).map((team) => team.id);
  if (teamIds.length > 0) {
    const { data: onDepartmentTeams, error: rosterError } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, team_id, teams!profiles_team_id_fkey(name)")
      .in("team_id", teamIds)
      .in("role", ["employee", "intern", "team_lead"])
      .eq("status", "active");

    if (rosterError) throw new Error(rosterError.message);

    for (const profile of (onDepartmentTeams as AssignableProfileRow[]) ?? []) {
      roster.set(profile.id, profile);
    }
  }

  const profiles = [...roster.values()]
    .filter((profile) => !teamId || !profile.team_id || profile.team_id !== teamId)
    .sort((a, b) => a.full_name.localeCompare(b.full_name));

  return profiles.map((profile) => ({
    ...toTeamPerson(profile),
    team_id: profile.team_id,
    team_name: teamNameFromRow(profile),
  }));
}

export async function getDepartmentLeadCandidatesForCreate(
  departmentId: Department
): Promise<TeamPerson[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, team_id")
    .eq("department_id", departmentId)
    .in("role", ["employee", "team_lead"])
    .eq("status", "active")
    .order("full_name", { ascending: true });

  return ((data as Profile[]) ?? []).map(toTeamPerson);
}

export async function getDepartmentTeamLeadCandidates(
  departmentId: Department
): Promise<TeamPerson[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("department_id", departmentId)
    .eq("role", "employee")
    .eq("status", "active")
    .order("full_name", { ascending: true });

  return ((data as Profile[]) ?? []).map(toTeamPerson);
}

export async function getTeamLeadCandidatesForTeam(
  departmentId: Department,
  teamId: string
): Promise<TeamPerson[]> {
  const supabase = await createClient();

  const [{ data: employees }, { data: teamLeadsOnTeam }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, role, team_id")
      .eq("department_id", departmentId)
      .eq("role", "employee")
      .eq("status", "active")
      .order("full_name", { ascending: true }),
    supabase
      .from("profiles")
      .select("id, full_name, email, role, team_id")
      .eq("department_id", departmentId)
      .eq("role", "team_lead")
      .eq("team_id", teamId)
      .eq("status", "active")
      .order("full_name", { ascending: true }),
  ]);

  const candidates = new Map<string, TeamPerson>();
  for (const profile of [
    ...((employees as Profile[]) ?? []),
    ...((teamLeadsOnTeam as Profile[]) ?? []),
  ]) {
    candidates.set(profile.id, toTeamPerson(profile));
  }

  const { data: currentLead } = await supabase
    .from("teams")
    .select("team_lead_id")
    .eq("id", teamId)
    .single();

  if (currentLead?.team_lead_id && !candidates.has(currentLead.team_lead_id)) {
    const { data: leadProfile } = await supabase
      .from("profiles")
      .select("id, full_name, email, role")
      .eq("id", currentLead.team_lead_id)
      .maybeSingle();
    if (leadProfile) {
      candidates.set(leadProfile.id, toTeamPerson(leadProfile as Profile));
    }
  }

  return [...candidates.values()].sort((a, b) =>
    a.full_name.localeCompare(b.full_name)
  );
}
