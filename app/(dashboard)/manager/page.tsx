import Link from "next/link";
import { Header } from "@/components/layout/header";
import { PageHero } from "@/components/control-center/page-hero";
import { MetricBento } from "@/components/control-center/metric-bento";
import { ApprovalQueuePanel } from "@/components/control-center/approval-queue-panel";
import { LateWeekPanel } from "@/components/control-center/late-week-panel";
import { PersonalHistoryTable } from "@/components/employee/personal-history-table";
import { SpikeAlerts } from "@/components/manager/spike-alerts";
import { PersonalSelfServiceSection } from "@/components/staff/personal-self-service-section";
import { Button } from "@/components/ui/button";
import {
  filterLateArrivalsByMemberIds,
  getLateArrivalsWithEmployees,
  getLeaveBalance,
  getManagedMemberIds,
  getManagedMetrics,
  getMyLateArrivals,
  getMyLeaveRequests,
  getPendingLeaveRequestsForScope,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import { departmentLabel } from "@/lib/utils/format";
import { formatScopeBreakdown } from "@/lib/utils/role-counts";
import { getSelfServicePaths } from "@/lib/utils/self-service-paths";
import {
  computeApprovalRate,
  countLateArrivalsOnDate,
  departmentIncludesSaturday,
  getWeeklyLateStats,
} from "@/lib/utils/late-stats";
import { CalendarOff, Clock, TrendingUp, Users } from "lucide-react";

export default async function ManagerDashboardPage() {
  const profile = await requireRole("manager");
  const department = departmentLabel(profile.department_id);
  const paths = getSelfServicePaths("manager")!;

  const memberIds = await getManagedMemberIds(profile.id);

  const [
    pending,
    allLate,
    metrics,
    balance,
    myLeaveRequests,
    myLateArrivals,
  ] = await Promise.all([
    getPendingLeaveRequestsForScope(profile),
    getLateArrivalsWithEmployees(),
    getManagedMetrics(profile.id),
    getLeaveBalance(profile.id),
    getMyLeaveRequests(profile.id),
    getMyLateArrivals(profile.id),
  ]);

  const lateArrivals = filterLateArrivalsByMemberIds(allLate, memberIds);
  const today = new Date().toISOString().slice(0, 10);
  const lateToday = countLateArrivalsOnDate(lateArrivals, today);
  const approvalRate = computeApprovalRate(
    metrics.approvedLeaves,
    metrics.leavesThisMonth
  );
  const weeklyStats = getWeeklyLateStats(lateArrivals, metrics.headcount, {
    includeSaturday: departmentIncludesSaturday(profile.department_id),
  });

  const headcountHint = formatScopeBreakdown(metrics);

  return (
    <>
      <Header title="Dashboard" />
      <div className="space-y-8 p-6 lg:p-8">
        <PageHero
          title="Manager Oversight"
          description="Apply for your own leave, log late arrivals, and manage your teams."
          scopeLabel={department}
        />

        <PersonalSelfServiceSection balance={balance} />

        <PersonalHistoryTable
          leaveRequests={myLeaveRequests}
          lateArrivals={myLateArrivals}
          limit={8}
          showViewAll
          leavesHref={paths.leaves}
          lateHref={paths.attendance}
        />

        <div className="border-t border-border pt-8">
          <h2 className="text-lg font-semibold text-foreground">Team oversight</h2>
          <p className="mt-1 text-sm text-muted">
            Metrics and actions for people in your reporting hierarchy.
          </p>
        </div>

        <MetricBento
          metrics={[
            {
              label: "Team Size",
              value: metrics.headcount,
              hint: headcountHint || "No direct reports yet",
              icon: Users,
            },
            {
              label: "Pending Approvals",
              value: metrics.pendingApprovals,
              hint: "leave requests awaiting review",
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

        <SpikeAlerts arrivals={lateArrivals} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ApprovalQueuePanel
              requests={pending.slice(0, 5)}
              viewAllHref="/manager/approvals"
              subtitle="Pending requests from your teams."
            />
          </div>
          <div className="lg:col-span-4">
            <LateWeekPanel stats={weeklyStats} teamSize={metrics.headcount} />
          </div>
        </div>

        <Button asChild variant="secondary" size="sm">
          <Link href="/manager/late">Open late monitoring</Link>
        </Button>
      </div>
    </>
  );
}
