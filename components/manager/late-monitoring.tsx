"use client";

import { useTransition } from "react";
import { acknowledgeLateArrival } from "@/lib/actions/late-arrivals";
import type { LateArrival, Profile } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { SpikeAlerts } from "@/components/manager/spike-alerts";
import { ExportReportButton } from "@/components/reports/export-report-button";
import {
  departmentLabel,
  formatDate,
  formatTime,
  lateStatusLabel,
} from "@/lib/utils/format";

type ArrivalWithEmployee = LateArrival & {
  employee: Pick<Profile, "full_name" | "email" | "wing">;
};

interface LateMonitoringProps {
  arrivals: ArrivalWithEmployee[];
}

export function LateMonitoring({ arrivals }: LateMonitoringProps) {
  const [isPending, startTransition] = useTransition();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const thisMonth = arrivals.filter(
    (a) => new Date(a.date) >= monthStart
  );

  const trends = thisMonth.reduce<
    Record<string, { name: string; wing: Profile["wing"]; count: number }>
  >((acc, a) => {
    const key = a.employee_id;
    if (!acc[key]) {
      acc[key] = {
        name: a.employee.full_name,
        wing: a.employee.wing,
        count: 0,
      };
    }
    acc[key].count += 1;
    return acc;
  }, {});

  const trendList = Object.values(trends).sort((a, b) => b.count - a.count);

  function handleAcknowledge(id: string) {
    startTransition(async () => {
      await acknowledgeLateArrival(id);
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Attendance trends and spike detection for your department
        </p>
        <ExportReportButton label="Export Attendance Report" />
      </div>

      <SpikeAlerts arrivals={arrivals} />

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Late Arrivals This Month"
          value={thisMonth.length}
          hint="in your department"
        />
        <StatCard
          label="Employees Affected"
          value={trendList.length}
          hint="with at least one late log"
        />
      </div>

      {trendList.length > 0 && (
        <Card title="Monthly Trends" description="Late counts per employee">
          <CardBody className="space-y-3">
            {trendList.map((t) => (
              <div
                key={t.name}
                className="flex items-center justify-between rounded-xl border border-stone-100 bg-stone-50/50 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {departmentLabel(t.wing)}
                  </p>
                </div>
                <p className="text-lg font-semibold text-stone-900">
                  {t.count}×{" "}
                  <span className="text-xs font-normal text-stone-500">
                    this month
                  </span>
                </p>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      <Card title="Recent Late Arrivals">
        <CardBody className="p-0">
          {arrivals.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No late arrivals recorded" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-100 text-xs font-medium uppercase tracking-wide text-stone-400">
                    <th className="px-6 py-3">Employee</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Time</th>
                    <th className="px-6 py-3">Reason</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {arrivals.map((a) => (
                    <tr key={a.id} className="hover:bg-stone-50/80">
                      <td className="px-6 py-4">
                        <p className="font-medium text-stone-900">
                          {a.employee.full_name}
                        </p>
                        <p className="text-xs text-stone-500">
                          {a.employee.email}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-stone-600">
                        {formatDate(a.date)}
                      </td>
                      <td className="px-6 py-4 text-stone-600">
                        {formatTime(a.arrival_time)}
                      </td>
                      <td className="max-w-[200px] truncate px-6 py-4 text-stone-600">
                        {a.reason}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={a.status}>
                          {lateStatusLabel(a.status)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        {a.status === "reported" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isPending}
                            onClick={() => handleAcknowledge(a.id)}
                          >
                            Acknowledge
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
