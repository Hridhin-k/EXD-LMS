import { PageShell } from "@/components/layout/page-shell";
import { QuickLinks } from "@/components/layout/quick-links";
import { MetricBento } from "@/components/control-center/metric-bento";
import {
  filterLateArrivalsByMemberIds,
  getLateArrivalsWithEmployees,
  getTeamMemberIds,
  getTeamMetrics,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import { departmentLabel } from "@/lib/utils/format";
import { formatScopeBreakdown } from "@/lib/utils/role-counts";
import {
  computeApprovalRate,
  countLateArrivalsOnDate,
} from "@/lib/utils/late-stats";
import { CalendarOff, Clock, TrendingUp, Users } from "lucide-react";

export default async function TeamLeadDashboardPage() {
  const profile = await requireRole("team_lead");
  const department = departmentLabel(profile.department_id);
  const teamId = profile.team_id;
  const memberIds = teamId ? await getTeamMemberIds(teamId) : [];

  const [allLate, metrics] = await Promise.all([
    getLateArrivalsWithEmployees(),
    teamId
      ? getTeamMetrics(teamId)
      : Promise.resolve({
          headcount: 0,
          managers: 0,
          interns: 0,
          employees: 0,
          teamLeads: 0,
          leavesThisMonth: 0,
          approvedLeaves: 0,
          lateArrivals: 0,
          pendingApprovals: 0,
        }),
  ]);

  const lateArrivals = filterLateArrivalsByMemberIds(allLate, memberIds);
  const today = new Date().toISOString().slice(0, 10);
  const lateToday = countLateArrivalsOnDate(lateArrivals, today);
  const approvalRate = computeApprovalRate(
    metrics.approvedLeaves,
    metrics.leavesThisMonth
  );

  return (
    <PageShell
      title="Dashboard"
      description={`Team oversight for ${department}. Use the sidebar for your own leave and attendance.`}
    >
      <MetricBento
        metrics={[
          {
            label: "Team Size",
            value: metrics.headcount,
            hint: formatScopeBreakdown(metrics) || "No direct reports yet",
            icon: Users,
          },
          {
            label: "Pending Approvals",
            value: metrics.pendingApprovals,
            hint: "Leave requests awaiting review",
            icon: CalendarOff,
          },
          {
            label: "Late Arrivals Today",
            value: lateToday,
            hint: `${metrics.lateArrivals} this month`,
            hintTone: lateToday > 0 ? "negative" : "default",
            icon: Clock,
            iconClassName: "text-error",
            iconBgClassName: "bg-red-50",
          },
          {
            label: "Team Performance",
            value: `${approvalRate}%`,
            hint: "Leave approval rate this month",
            hintTone: "positive",
            icon: TrendingUp,
            wide: true,
          },
        ]}
      />

      <QuickLinks
        links={[
          { href: "/team-lead/approvals", label: "Approvals" },
          { href: "/team-lead/team", label: "Team members" },
          { href: "/team-lead/late", label: "Late monitoring" },
        ]}
      />
    </PageShell>
  );
}
