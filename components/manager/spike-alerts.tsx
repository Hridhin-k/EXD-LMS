import type { EmployeeSummary, LateArrival } from "@/lib/types/database";
import { computeSpikeAlerts } from "@/lib/utils/spike-alerts";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { AlertTriangle } from "lucide-react";

type ArrivalWithEmployee = LateArrival & {
  employee: EmployeeSummary;
};

interface SpikeAlertsProps {
  arrivals: ArrivalWithEmployee[];
}

export function SpikeAlerts({ arrivals }: SpikeAlertsProps) {
  const alerts = computeSpikeAlerts(arrivals);

  return (
    <Card
      title="Pattern alerts"
      description="Flags employees with repeated late logs: 3+ times this month (critical), or 2+ times in the last 7 days (warning)"
    >
      <CardBody>
        {alerts.length === 0 ? (
          <EmptyState
            title="No alerts this period"
            description="Employees with repeated late arrivals will appear here."
          />
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={`${alert.employeeId}-${alert.severity}`}
                className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface-muted/50 px-4 py-3"
              >
                <AlertTriangle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    alert.severity === "critical"
                      ? "text-red-600"
                      : "text-amber-600"
                  }`}
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    {alert.name}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">{alert.message}</p>
                </div>
                <Badge
                  variant={alert.severity === "critical" ? "rejected" : "pending"}
                >
                  {alert.severity === "critical" ? "Critical" : "Warning"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
