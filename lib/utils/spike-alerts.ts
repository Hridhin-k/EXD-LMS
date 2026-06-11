import type { LateArrival, Profile } from "@/lib/types/database";

export interface SpikeAlert {
  employeeId: string;
  name: string;
  count: number;
  severity: "warning" | "critical";
  message: string;
}

type ArrivalWithEmployee = LateArrival & {
  employee: Pick<Profile, "full_name" | "email" | "wing">;
};

const CRITICAL_THRESHOLD = 3;
const WARNING_THRESHOLD = 2;

export function computeSpikeAlerts(arrivals: ArrivalWithEmployee[]): SpikeAlert[] {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const twoWeeksAgo = new Date(now);
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  const byEmployee = arrivals.reduce<
    Record<
      string,
      { name: string; thisMonth: number; thisWeek: number; lastWeek: number }
    >
  >((acc, a) => {
    const date = new Date(a.date);
    if (!acc[a.employee_id]) {
      acc[a.employee_id] = {
        name: a.employee.full_name,
        thisMonth: 0,
        thisWeek: 0,
        lastWeek: 0,
      };
    }
    if (date >= monthStart) acc[a.employee_id].thisMonth += 1;
    if (date >= weekAgo) acc[a.employee_id].thisWeek += 1;
    else if (date >= twoWeeksAgo) acc[a.employee_id].lastWeek += 1;
    return acc;
  }, {});

  const alerts: SpikeAlert[] = [];

  for (const [employeeId, stats] of Object.entries(byEmployee)) {
    if (stats.thisMonth >= CRITICAL_THRESHOLD) {
      alerts.push({
        employeeId,
        name: stats.name,
        count: stats.thisMonth,
        severity: "critical",
        message: `${stats.name} was late ${stats.thisMonth} times this month`,
      });
    } else if (stats.thisWeek >= WARNING_THRESHOLD) {
      alerts.push({
        employeeId,
        name: stats.name,
        count: stats.thisWeek,
        severity: "warning",
        message: `${stats.name} was late ${stats.thisWeek} times in the last 7 days`,
      });
    } else if (stats.thisWeek > stats.lastWeek && stats.thisWeek >= 1) {
      alerts.push({
        employeeId,
        name: stats.name,
        count: stats.thisWeek,
        severity: "warning",
        message: `${stats.name} shows a week-over-week spike (${stats.lastWeek} → ${stats.thisWeek})`,
      });
    }
  }

  return alerts.sort((a, b) => {
    if (a.severity === b.severity) return b.count - a.count;
    return a.severity === "critical" ? -1 : 1;
  });
}
