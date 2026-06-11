import { getAllProfiles } from "@/lib/data/queries";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DepartmentOversight } from "@/components/admin/department-oversight";
import { ExportReportButton } from "@/components/reports/export-report-button";

interface AnalyticsDashboardProps {
  analytics: {
    totalStaff: number;
    development: number;
    marketing: number;
    internCount: number;
    pendingApprovals: number;
    approvedLeavesThisMonth: number;
    totalLeavesThisMonth: number;
    lateArrivalsThisMonth: number;
    lateByEmployee: Record<string, number>;
    departmentMetrics: {
      development: {
        headcount: number;
        interns: number;
        employees: number;
        leavesThisMonth: number;
        approvedLeaves: number;
        lateArrivals: number;
        pendingApprovals: number;
      };
      marketing: {
        headcount: number;
        interns: number;
        employees: number;
        leavesThisMonth: number;
        approvedLeaves: number;
        lateArrivals: number;
        pendingApprovals: number;
      };
    };
  };
}

export async function AnalyticsDashboard({
  analytics,
}: AnalyticsDashboardProps) {
  const profiles = await getAllProfiles();
  const profileMap = new Map(profiles.map((p) => [p.id, p]));

  const lateTrends = Object.entries(analytics.lateByEmployee)
    .map(([id, count]) => ({
      name: profileMap.get(id)?.full_name ?? "Unknown",
      role: profileMap.get(id)?.role ?? "employee",
      count,
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-stone-500">
          Organization-wide attendance and leave insights
        </p>
        <ExportReportButton label="Export Analytics Report" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active Staff" value={analytics.totalStaff} />
        <StatCard
          label="Pending Approvals"
          value={analytics.pendingApprovals}
          hint="awaiting review"
        />
        <StatCard
          label="Leaves This Month"
          value={analytics.totalLeavesThisMonth}
          hint={`${analytics.approvedLeavesThisMonth} approved`}
        />
        <StatCard
          label="Late Arrivals"
          value={analytics.lateArrivalsThisMonth}
          hint="this month"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Development" value={analytics.development} />
        <StatCard label="Marketing" value={analytics.marketing} />
        <StatCard
          label="Interns"
          value={analytics.internCount}
          hint="across both departments"
        />
      </div>

      <DepartmentOversight
        development={analytics.departmentMetrics.development}
        marketing={analytics.departmentMetrics.marketing}
      />

      <Card
        title="Late Arrival Trends"
        description="Staff with the most late logs this month"
      >
        <CardBody>
          {lateTrends.length === 0 ? (
            <EmptyState title="No late arrivals this month" />
          ) : (
            <div className="space-y-3">
              {lateTrends.map((t) => (
                <div
                  key={t.name}
                  className="flex items-center justify-between rounded-xl border border-stone-100 bg-stone-50/50 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-stone-900">
                      {t.name}
                    </p>
                    <p className="text-xs capitalize text-stone-500">
                      {t.role}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-stone-900">
                    {t.count}×
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
