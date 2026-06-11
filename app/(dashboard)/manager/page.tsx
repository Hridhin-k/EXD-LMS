import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { SpikeAlerts } from "@/components/manager/spike-alerts";
import {
  getDepartmentMetrics,
  getLateArrivalsWithEmployees,
  getPendingLeaveRequests,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import {
  formatDate,
  leaveTypeLabel,
  wingLabel,
} from "@/lib/utils/format";

export default async function ManagerDashboardPage() {
  const profile = await requireRole("manager");

  const [pending, lateArrivals, metrics] = await Promise.all([
    getPendingLeaveRequests(),
    getLateArrivalsWithEmployees(),
    getDepartmentMetrics(profile.wing ?? undefined),
  ]);

  return (
    <>
      <Header
        title="Department Overview"
        description={`${wingLabel(profile.wing)} — operational efficiency & team attendance`}
      />
      <div className="space-y-8 p-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Team Size" value={metrics.headcount} />
          <StatCard
            label="Pending Approvals"
            value={metrics.pendingApprovals}
            hint="leave requests"
          />
          <StatCard
            label="Leaves This Month"
            value={metrics.leavesThisMonth}
            hint={`${metrics.approvedLeaves} approved`}
          />
          <StatCard
            label="Late Arrivals"
            value={metrics.lateArrivals}
            hint="this month"
          />
        </div>

        <SpikeAlerts arrivals={lateArrivals} />

        <Card
          title="Pending Leave Requests"
          description="Review queue — approve or reject with audit comments"
        >
          <CardBody className="space-y-4">
            {pending.length === 0 ? (
              <EmptyState title="No pending leave requests" />
            ) : (
              <>
                {pending.slice(0, 5).map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-100 bg-stone-50/50 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-stone-900">
                        {req.employee.full_name}
                      </p>
                      <p className="text-xs text-stone-500">
                        {leaveTypeLabel(req.leave_type)} ·{" "}
                        {formatDate(req.start_date)} – {formatDate(req.end_date)}
                      </p>
                    </div>
                    <Badge variant="pending">Pending</Badge>
                  </div>
                ))}
                <Button asChild variant="secondary" size="sm">
                  <Link href="/manager/approvals">Open approval queue</Link>
                </Button>
              </>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
