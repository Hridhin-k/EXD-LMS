import { PageShell } from "@/components/layout/page-shell";
import { QuickLinks } from "@/components/layout/quick-links";
import { MetricBento } from "@/components/control-center/metric-bento";
import { DepartmentOversight } from "@/components/admin/department-oversight";
import { getAnalytics, getLateArrivalsWithEmployees } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import {
  computeApprovalRate,
  countLateArrivalsOnDate,
} from "@/lib/utils/late-stats";
import { CalendarOff, Clock, TrendingUp } from "lucide-react";

export default async function AdminDashboardPage() {
  await requireRole("admin");

  const [analytics, lateArrivals] = await Promise.all([
    getAnalytics(),
    getLateArrivalsWithEmployees(),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const lateToday = countLateArrivalsOnDate(lateArrivals, today);
  const approvalRate = computeApprovalRate(
    analytics.approvedLeavesThisMonth,
    analytics.totalLeavesThisMonth
  );

  return (
    <PageShell
      title="Dashboard"
      description="Organization-wide leave and attendance at a glance."
    >
      <MetricBento
        metrics={[
          {
            label: "Pending Approvals",
            value: analytics.pendingApprovals,
            hint: `${analytics.pendingApprovals} awaiting decision · ${analytics.totalLeavesThisMonth} submitted this month`,
            icon: CalendarOff,
          },
          {
            label: "Late Arrivals Today",
            value: lateToday,
            hint:
              analytics.lateArrivalsThisMonth > 0
                ? `${analytics.lateArrivalsThisMonth} this month`
                : "No late logs today",
            hintTone: lateToday > 0 ? "negative" : "default",
            icon: Clock,
            iconClassName: "text-error",
            iconBgClassName: "bg-red-50",
          },
          {
            label: "Approval Rate",
            value: `${approvalRate}%`,
            hint: "Approved requests ÷ all requests submitted this month",
            hintTone: "positive",
            icon: TrendingUp,
            wide: true,
          },
        ]}
      />

      <DepartmentOversight
        explaineddigital={analytics.departmentMetrics.explaineddigital}
        theBetterAgency={analytics.departmentMetrics.the_better_agency}
      />

      <QuickLinks
        links={[
          { href: "/admin/approvals", label: "Approvals" },
          { href: "/admin/late", label: "Late monitoring" },
          { href: "/admin/invites", label: "Invitations" },
          { href: "/admin/users", label: "Members" },
          { href: "/admin/teams", label: "Teams" },
        ]}
      />
    </PageShell>
  );
}
