"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { acknowledgeLateArrival } from "@/lib/actions/late-arrivals";
import { toast } from "@/lib/utils/toast";
import type { EmployeeSummary, LateArrival } from "@/lib/types/database";
import {
  countLateArrivalsOnDate,
  lateOffsetMinutes,
  monthOverMonthLateChange,
} from "@/lib/utils/late-stats";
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
import { cn } from "@/lib/utils/cn";
import {
  getDepartmentWorkStartSummary,
  getDepartmentWorkStartTime,
} from "@/lib/utils/work-hours";

type ArrivalWithEmployee = LateArrival & {
  employee: EmployeeSummary;
};

interface LateMonitoringProps {
  arrivals: ArrivalWithEmployee[];
  scope?: "department" | "organization" | "team";
}

function formatMinutesLate(minutes: number) {
  if (minutes <= 0) return "On time";
  if (minutes < 60) return `${minutes} min late`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m late` : `${h}h late`;
}

export function LateMonitoring({
  arrivals,
  scope = "department",
}: LateMonitoringProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeId, setActiveId] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  const thisMonth = useMemo(() => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    return arrivals.filter((a) => new Date(a.date) >= monthStart);
  }, [arrivals]);

  const monthChange = useMemo(
    () => monthOverMonthLateChange(arrivals),
    [arrivals]
  );

  const lateToday = useMemo(
    () => countLateArrivalsOnDate(arrivals, today),
    [arrivals, today]
  );

  const awaitingReview = useMemo(
    () =>
      arrivals.filter((a) => a.source === "self" && a.status === "reported")
        .length,
    [arrivals]
  );

  const trendList = useMemo(() => {
    const trends = thisMonth.reduce<
      Record<
        string,
        {
          name: string;
          department_id: EmployeeSummary["department_id"];
          count: number;
        }
      >
    >((acc, a) => {
      const key = a.employee_id;
      if (!acc[key]) {
        acc[key] = {
          name: a.employee.full_name,
          department_id: a.employee.department_id,
          count: 0,
        };
      }
      acc[key].count += 1;
      return acc;
    }, {});

    return Object.values(trends).sort((a, b) => b.count - a.count);
  }, [thisMonth]);

  function handleAcknowledge(id: string) {
    setActiveId(id);
    startTransition(async () => {
      const result = await acknowledgeLateArrival(id);
      setActiveId(null);
      if (result?.error) {
        toast.error("Could not acknowledge", result.error);
        return;
      }
      toast.success("Late arrival acknowledged");
      router.refresh();
    });
  }

  const scopeLabel =
    scope === "organization"
      ? "the whole organization"
      : scope === "team"
        ? "your team"
        : "your department";

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-border bg-surface-elevated p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-foreground">
          What this page shows
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          Employees log when they arrive after their department start time. This
          page lists those entries for {scopeLabel}, highlights repeat patterns,
          and lets you mark logs as reviewed.
        </p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-border-subtle bg-surface-muted/50 px-3 py-2.5">
            <dt className="font-medium text-foreground">Working hours</dt>
            <dd className="mt-0.5 text-muted">
              {getDepartmentWorkStartSummary()}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-muted/50 px-3 py-2.5">
            <dt className="font-medium text-foreground">Reported</dt>
            <dd className="mt-0.5 text-muted">
              Employee submitted a late log — still needs your review.
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-muted/50 px-3 py-2.5">
            <dt className="font-medium text-foreground">Acknowledged</dt>
            <dd className="mt-0.5 text-muted">
              You have reviewed the entry, or it was logged by a reviewer. No
              further action needed.
            </dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-wrap justify-end">
          <ExportReportButton label="Export report (CSV)" />
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Late logs this month"
          value={thisMonth.length}
          subtext={
            monthChange.delta === 0
              ? "Same as last month"
              : monthChange.delta > 0
                ? `${monthChange.delta} more than last month`
                : `${Math.abs(monthChange.delta)} fewer than last month`
          }
          accent="warning"
        />
        <StatCard
          label="Late logs today"
          value={lateToday}
          subtext={lateToday === 0 ? "No entries yet today" : `As of ${formatDate(today)}`}
          accent="rose"
        />
        <StatCard
          label="Needs your review"
          value={awaitingReview}
          subtext="Status: Reported"
          accent="info"
        />
        <StatCard
          label="People with late logs"
          value={trendList.length}
          subtext="Unique employees this month"
          accent="default"
        />
      </div>

      <SpikeAlerts arrivals={arrivals} />

      {trendList.length > 0 && (
        <Card
          title="Late frequency this month"
          description="Employees sorted by how many late logs they submitted in the current month"
          tint="warning"
        >
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="data-table w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      #
                    </th>
                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Employee
                    </th>
                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Department
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Late days
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {trendList.map((t, index) => (
                    <tr key={t.name}>
                      <td className="px-5 py-3 tabular-nums text-muted">
                        {index + 1}
                      </td>
                      <td className="px-5 py-3 font-medium text-foreground">
                        {t.name}
                      </td>
                      <td className="px-5 py-3 text-muted">
                        {departmentLabel(t.department_id)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="font-semibold tabular-nums text-foreground">
                          {t.count}
                        </span>
                        <span className="ml-1 text-xs text-muted">
                          {t.count === 1 ? "day" : "days"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      )}

      <Card
        title="All late arrival logs"
        description={`Latest entries across ${scopeLabel}. Start time follows each employee's department.`}
        tint="info"
      >
        <CardBody className="p-0">
          {arrivals.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No late arrivals recorded"
                description="When employees log late arrivals, they will appear here with date, time, and reason."
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="data-table w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Employee
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Department
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Date
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Arrival
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Reason
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Status
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {arrivals.map((a) => {
                      const rowPending = isPending && activeId === a.id;
                      const requiresReview =
                        a.source === "self" && a.status === "reported";
                      const workStartTime = getDepartmentWorkStartTime(
                        a.employee.department_id
                      );
                      const minutesLate = lateOffsetMinutes(
                        a.arrival_time,
                        a.employee.department_id
                      );

                      return (
                        <tr key={a.id}>
                          <td className="px-5 py-4">
                            <p className="font-medium text-foreground">
                              {a.employee.full_name}
                            </p>
                            <p className="text-xs text-muted">
                              {a.employee.email}
                            </p>
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-muted">
                              {departmentLabel(a.employee.department_id)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                              Starts {formatTime(workStartTime)}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-foreground">
                            {formatDate(a.date)}
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-medium text-foreground">
                              {formatTime(a.arrival_time)}
                            </p>
                            <p
                              className={cn(
                                "text-xs",
                                minutesLate > 0 ? "text-warning" : "text-muted"
                              )}
                            >
                              {formatMinutesLate(minutesLate)}
                            </p>
                          </td>
                          <td className="max-w-xs px-5 py-4">
                            <p
                              className="line-clamp-2 text-muted"
                              title={a.reason}
                            >
                              {a.reason}
                            </p>
                          </td>
                          <td className="px-5 py-4">
                            <Badge
                              variant={requiresReview ? "reported" : "acknowledged"}
                            >
                              {requiresReview
                                ? lateStatusLabel("reported")
                                : lateStatusLabel("acknowledged")}
                            </Badge>
                            <p className="mt-1 text-[11px] text-muted">
                              {requiresReview
                                ? "Awaiting review"
                                : a.source === "superior"
                                  ? "Logged by reviewer"
                                  : "Reviewed"}
                            </p>
                          </td>
                          <td className="px-5 py-4">
                            {requiresReview ? (
                              <Button
                                variant="secondary"
                                size="sm"
                                className="min-w-20"
                                disabled={rowPending}
                                onClick={() => handleAcknowledge(a.id)}
                              >
                                {rowPending ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  "Review"
                                )}
                              </Button>
                            ) : (
                              <span className="text-xs text-muted">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-border bg-surface-muted px-5 py-3 text-xs text-muted-foreground">
                Showing the {arrivals.length} most recent logs (newest first).
                {awaitingReview > 0 && (
                  <>
                    {" "}
                    <span className="font-medium text-foreground">
                      {awaitingReview}
                    </span>{" "}
                    still need review.
                  </>
                )}
              </div>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
