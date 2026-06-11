import { createClient } from "@/lib/supabase/server";
import {
  buildProfileSearchOrFilter,
  ROLE_RANK,
  type TeamDirectoryParams,
} from "@/lib/team-directory";
import type {
  Invitation,
  LateArrival,
  LeaveBalance,
  LeaveRequest,
  Profile,
  RequestStatus,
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
  wing?: Profile["wing"]
): Promise<
  (LeaveRequest & { employee: Pick<Profile, "full_name" | "email" | "wing"> })[]
> {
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
    .select("id, full_name, email, wing")
    .in("id", employeeIds);

  const profileMap = new Map(
    (profiles as Pick<Profile, "id" | "full_name" | "email" | "wing">[])?.map(
      (p) => [p.id, p]
    ) ?? []
  );

  const mapped = (requests as LeaveRequest[]).map((r) => ({
    ...r,
    employee: profileMap.get(r.employee_id) ?? {
      full_name: "Unknown",
      email: "",
      wing: "development" as const,
    },
  }));

  if (!wing) return mapped;
  return mapped.filter((r) => r.employee.wing === wing);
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
  (LateArrival & { employee: Pick<Profile, "full_name" | "email" | "wing"> })[]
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
    .select("id, full_name, email, wing")
    .in("id", employeeIds);

  const profileMap = new Map(
    (profiles as Pick<Profile, "id" | "full_name" | "email" | "wing">[])?.map(
      (p) => [p.id, p]
    ) ?? []
  );

  return (arrivals as LateArrival[]).map((a) => ({
    ...a,
    employee: profileMap.get(a.employee_id) ?? {
      full_name: "Unknown",
      email: "",
      wing: "development" as const,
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

  // Admins have wing = null and are org-wide — exclude them when filtering by department.
  if (filters.department !== "all") {
    query = query.eq("wing", filters.department);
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

export async function getDepartmentMetrics(wing?: Profile["wing"]) {
  const supabase = await createClient();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, role, wing, status")
    .eq("status", "active");

  const allProfiles = (profiles as Profile[]) ?? [];
  const deptProfiles = wing
    ? allProfiles.filter((p) => p.wing === wing)
    : allProfiles;

  const staff = deptProfiles.filter(
    (p) => p.role === "employee" || p.role === "intern"
  );
  const staffIds = staff.map((p) => p.id);

  if (staffIds.length === 0) {
    return {
      headcount: 0,
      interns: 0,
      employees: 0,
      leavesThisMonth: 0,
      approvedLeaves: 0,
      lateArrivals: 0,
      pendingApprovals: 0,
    };
  }

  const [{ data: leaves }, { data: lates }, { data: pending }] =
    await Promise.all([
      supabase
        .from("leave_requests")
        .select("id, status, employee_id")
        .gte("created_at", monthStart)
        .in("employee_id", staffIds),
      supabase
        .from("late_arrivals")
        .select("id, employee_id")
        .gte("date", monthStart)
        .in("employee_id", staffIds),
      supabase
        .from("leave_requests")
        .select("id, employee_id")
        .eq("status", "pending")
        .in("employee_id", staffIds),
    ]);

  return {
    headcount: staff.length,
    interns: staff.filter((p) => p.role === "intern").length,
    employees: staff.filter((p) => p.role === "employee").length,
    leavesThisMonth: leaves?.length ?? 0,
    approvedLeaves: (leaves as LeaveRequest[])?.filter((l) => l.status === "approved").length ?? 0,
    lateArrivals: lates?.length ?? 0,
    pendingApprovals: pending?.length ?? 0,
  };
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
    supabase.from("profiles").select("id, role, wing, status"),
    supabase
      .from("leave_requests")
      .select("id, status, created_at, leave_type")
      .gte("created_at", monthStart),
    supabase
      .from("late_arrivals")
      .select("id, employee_id, date")
      .gte("date", monthStart),
    supabase
      .from("leave_requests")
      .select("id")
      .eq("status", "pending"),
  ]);

  const allProfiles = (profiles as Profile[]) ?? [];
  const activeStaff = allProfiles.filter(
    (p) =>
      (p.role === "employee" || p.role === "intern") && p.status === "active"
  );

  const development = activeStaff.filter(
    (p) => p.wing === "development"
  ).length;
  const marketing = activeStaff.filter((p) => p.wing === "marketing").length;
  const internCount = activeStaff.filter((p) => p.role === "intern").length;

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

  const [devMetrics, mktMetrics] = await Promise.all([
    getDepartmentMetrics("development"),
    getDepartmentMetrics("marketing"),
  ]);

  return {
    totalStaff: activeStaff.length,
    development,
    marketing,
    internCount,
    pendingApprovals: pending?.length ?? 0,
    approvedLeavesThisMonth: approvedThisMonth,
    totalLeavesThisMonth: leavesThisMonth.length,
    lateArrivalsThisMonth: lateThisMonth.length,
    lateByEmployee,
    departmentMetrics: {
      development: devMetrics,
      marketing: mktMetrics,
    },
  };
}
