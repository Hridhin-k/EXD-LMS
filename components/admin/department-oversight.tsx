import { StatCard } from "@/components/ui/stat-card";
import { Card, CardBody } from "@/components/ui/card";
import type { DepartmentMetrics } from "@/lib/data/queries";
import {
  formatRoleBreakdown,
  headcountFromRoles,
} from "@/lib/utils/role-counts";

interface DepartmentOversightProps {
  explaineddigital: DepartmentMetrics;
  theBetterAgency: DepartmentMetrics;
}

function DepartmentCard({
  name,
  metrics,
  tint,
}: {
  name: string;
  metrics: DepartmentMetrics;
  tint: "accent" | "warning";
}) {
  const headcount = headcountFromRoles(metrics);

  return (
    <Card
      title={name}
      description="Active department members · monthly leave and late activity"
      tint={tint}
    >
      <CardBody>
        <div className="grid gap-3 sm:grid-cols-2">
          <StatCard
            label="Headcount"
            value={headcount}
            hint="Managers, team leads, employees, and interns"
            accent="info"
          />
          <StatCard
            label="Pending Approvals"
            value={metrics.pendingApprovals}
            accent="warning"
          />
          <StatCard
            label="Leave requests"
            value={metrics.leavesThisMonth}
            hint={`${metrics.approvedLeaves} approved this month`}
            accent="success"
          />
          <StatCard
            label="Late logs"
            value={metrics.lateArrivals}
            hint="entries this month"
            accent="rose"
          />
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          {formatRoleBreakdown(metrics)}
        </p>
      </CardBody>
    </Card>
  );
}

export function DepartmentOversight({
  explaineddigital,
  theBetterAgency,
}: DepartmentOversightProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <DepartmentCard
        name="Explained Digital"
        metrics={explaineddigital}
        tint="accent"
      />
      <DepartmentCard
        name="The Better Agency"
        metrics={theBetterAgency}
        tint="warning"
      />
    </div>
  );
}
