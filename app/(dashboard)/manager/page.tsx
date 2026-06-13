import { PageShell } from "@/components/layout/page-shell";
import { QuickLinks } from "@/components/layout/quick-links";
import { MetricBento } from "@/components/control-center/metric-bento";
import {
  filterLateArrivalsByMemberIds,
  getLateArrivalsWithEmployees,
  getManagedMemberIds,
  getManagedMetrics,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import { departmentLabel } from "@/lib/utils/format";
import { formatScopeBreakdown } from "@/lib/utils/role-counts";
import {
  computeApprovalRate,
  countLateArrivalsOnDate,
} from "@/lib/utils/late-stats";
import { CalendarOff, Clock, TrendingUp, Users } from "lucide-react";

export default async function ManagerDashboardPage() {
  const profile = await requireRole("manager");
  const department = departmentLabel(profile.department_id);
  const memberIds = await getManagedMemberIds(profile.id);

  const [allLate, metrics] = await Promise.all([
    getLateArrivalsWithEmployees(),
    getManagedMetrics(profile.id),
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
          { href: "/manager/approvals", label: "Approvals" },
          { href: "/manager/late", label: "Late monitoring" },
          { href: "/manager/teams", label: "Teams" },
        ]}
      />
    </PageShell>
  );
}
