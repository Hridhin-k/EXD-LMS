import { StatCard } from "@/components/ui/stat-card";
import { Card, CardBody } from "@/components/ui/card";

interface DeptMetrics {
  headcount: number;
  interns: number;
  employees: number;
  leavesThisMonth: number;
  approvedLeaves: number;
  lateArrivals: number;
  pendingApprovals: number;
}

interface DepartmentOversightProps {
  development: DeptMetrics;
  marketing: DeptMetrics;
}

function DepartmentCard({
  name,
  metrics,
}: {
  name: string;
  metrics: DeptMetrics;
}) {
  return (
    <Card title={name} description="Department performance this month">
      <CardBody>
        <div className="grid gap-3 sm:grid-cols-2">
          <StatCard label="Headcount" value={metrics.headcount} />
          <StatCard
            label="Pending Approvals"
            value={metrics.pendingApprovals}
          />
          <StatCard
            label="Leaves"
            value={metrics.leavesThisMonth}
            hint={`${metrics.approvedLeaves} approved`}
          />
          <StatCard label="Late Arrivals" value={metrics.lateArrivals} />
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          {metrics.employees} employees · {metrics.interns} interns
        </p>
      </CardBody>
    </Card>
  );
}

export function DepartmentOversight({
  development,
  marketing,
}: DepartmentOversightProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <DepartmentCard name="Development" metrics={development} />
      <DepartmentCard name="Marketing" metrics={marketing} />
    </div>
  );
}
