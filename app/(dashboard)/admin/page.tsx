import Link from "next/link";
import { Header } from "@/components/layout/header";
import { PageHero } from "@/components/control-center/page-hero";
import { MetricBento } from "@/components/control-center/metric-bento";
import { ApprovalQueuePanel } from "@/components/control-center/approval-queue-panel";
import { LateWeekPanel } from "@/components/control-center/late-week-panel";
import { InvitePanel } from "@/components/control-center/invite-panel";
import { DepartmentOversight } from "@/components/admin/department-oversight";
import { Button } from "@/components/ui/button";
import {
  getAnalytics,
  getLateArrivalsWithEmployees,
  getPendingLeaveRequests,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import {
  computeApprovalRate,
  countLateArrivalsOnDate,
  getWeeklyLateStats,
} from "@/lib/utils/late-stats";
import { CalendarOff, Clock, TrendingUp } from "lucide-react";

export default async function AdminDashboardPage() {
  await requireRole("admin");

  const [analytics, pending, lateArrivals] = await Promise.all([
    getAnalytics(),
    getPendingLeaveRequests(),
    getLateArrivalsWithEmployees(),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const lateToday = countLateArrivalsOnDate(lateArrivals, today);
  const approvalRate = computeApprovalRate(
    analytics.approvedLeavesThisMonth,
    analytics.totalLeavesThisMonth
  );
  const weeklyStats = getWeeklyLateStats(lateArrivals, analytics.totalStaff, {
    includeSaturday: true,
  });

  return (
    <>
      <Header title="Dashboard" />
      <div className="space-y-8 p-6 lg:p-8">
        <PageHero
          title="Admin Oversight"
          description="Monitor performance, manage leave approvals, and handle department assignments from your central admin hub."
          scopeLabel="Organization-wide"
        />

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

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <ApprovalQueuePanel
              requests={pending.slice(0, 5)}
              viewAllHref="/admin/approvals"
              subtitle="Pending requests across all departments."
            />
            <DepartmentOversight
              explaineddigital={analytics.departmentMetrics.explaineddigital}
              theBetterAgency={analytics.departmentMetrics.the_better_agency}
            />
          </div>
          <div className="space-y-6 lg:col-span-4">
            <LateWeekPanel stats={weeklyStats} teamSize={analytics.totalStaff} />
            <InvitePanel />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/users">Manage members</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
