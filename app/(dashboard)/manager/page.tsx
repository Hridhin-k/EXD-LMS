import Link from "next/link";
import { Header } from "@/components/layout/header";
import { PageHero } from "@/components/control-center/page-hero";
import { MetricBento } from "@/components/control-center/metric-bento";
import { ApprovalQueuePanel } from "@/components/control-center/approval-queue-panel";
import { LateWeekPanel } from "@/components/control-center/late-week-panel";
import { SpikeAlerts } from "@/components/manager/spike-alerts";
import { Button } from "@/components/ui/button";
import {
  getDepartmentMetrics,
  getLateArrivalsWithEmployees,
  getPendingLeaveRequests,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import { departmentLabel } from "@/lib/utils/format";
import {
  computeApprovalRate,
  countLateArrivalsOnDate,
  getWeeklyLateStats,
} from "@/lib/utils/late-stats";
import { CalendarOff, Clock, TrendingUp, Users } from "lucide-react";
import type { LateArrival, Profile } from "@/lib/types/database";

type ArrivalWithEmployee = LateArrival & {
  employee: Pick<Profile, "full_name" | "email" | "wing">;
};

function filterByDepartment(
  arrivals: ArrivalWithEmployee[],
  wing: Profile["wing"]
) {
  if (!wing) return arrivals;
  return arrivals.filter((a) => a.employee.wing === wing);
}

export default async function ManagerDashboardPage() {
  const profile = await requireRole("manager");
  const department = departmentLabel(profile.wing);

  const [allPending, allLate, metrics] = await Promise.all([
    getPendingLeaveRequests(profile.wing ?? undefined),
    getLateArrivalsWithEmployees(),
    getDepartmentMetrics(profile.wing ?? undefined),
  ]);

  const lateArrivals = filterByDepartment(allLate, profile.wing);
  const today = new Date().toISOString().slice(0, 10);
  const lateToday = countLateArrivalsOnDate(lateArrivals, today);
  const approvalRate = computeApprovalRate(
    metrics.approvedLeaves,
    metrics.leavesThisMonth
  );
  const weeklyStats = getWeeklyLateStats(lateArrivals, metrics.headcount);

  return (
    <>
      <Header title="Dashboard" />
      <div className="space-y-8 p-6 lg:p-8">
        <PageHero
          title="Manager Oversight"
          description="Monitor performance, manage leave approvals, and track attendance for your department."
          scopeLabel={department}
        />

        <MetricBento
          metrics={[
            {
              label: "Team Size",
              value: metrics.headcount,
              hint: `${metrics.employees} employees · ${metrics.interns} interns`,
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
              label: "Department Performance",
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
              requests={allPending.slice(0, 5)}
              viewAllHref="/manager/approvals"
              subtitle={`Pending requests from ${department}.`}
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
