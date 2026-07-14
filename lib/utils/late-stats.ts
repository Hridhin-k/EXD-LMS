import type { LateArrival } from "@/lib/types/database";
import type { Department } from "@/lib/types/database";
import { getDepartmentWorkStartTime } from "@/lib/utils/work-hours";
import {
  format,
  startOfWeek,
  addDays,
  isSameDay,
  parseISO,
  subDays,
  subMonths,
} from "date-fns";

export interface WeeklyLateStat {
  label: string;
  count: number;
  pct: number;
}

interface WeeklyLateStatsOptions {
  includeSaturday?: boolean;
}

export function departmentIncludesSaturday(department?: Department | null) {
  return department === "the_better_agency";
}

export function getWeeklyLateStats(
  arrivals: LateArrival[],
  teamSize: number,
  options: WeeklyLateStatsOptions = {}
): WeeklyLateStat[] {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const workingDayCount = options.includeSaturday ? 6 : 5;
  const days = Array.from({ length: workingDayCount }, (_, i) =>
    addDays(weekStart, i)
  );

  return days.map((day) => {
    const count = arrivals.filter((a) =>
      isSameDay(parseISO(a.date), day)
    ).length;
    const pct =
      teamSize > 0 ? Math.min(100, Math.round((count / teamSize) * 100)) : 0;
    return {
      label: format(day, "EEEE"),
      count,
      pct,
    };
  });
}

export function countLateArrivalsOnDate(
  arrivals: LateArrival[],
  date: string
) {
  return arrivals.filter((a) => a.date === date).length;
}

export function computeApprovalRate(
  approved: number,
  total: number
): number {
  if (total <= 0) return 100;
  return Math.round((approved / total) * 1000) / 10;
}

export function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m ?? 0);
}

function officeStartMinutes(department?: Department | null) {
  return parseTimeToMinutes(getDepartmentWorkStartTime(department));
}

export function lateOffsetMinutes(
  arrivalTime: string,
  department?: Department | null
): number {
  return Math.max(
    0,
    parseTimeToMinutes(arrivalTime) - officeStartMinutes(department)
  );
}

export function countLateArrivalsInMonth(
  arrivals: LateArrival[],
  year: number,
  month: number
) {
  return arrivals.filter((a) => {
    const d = parseISO(a.date);
    return d.getFullYear() === year && d.getMonth() === month;
  }).length;
}

export function monthOverMonthLateChange(arrivals: LateArrival[]) {
  const now = new Date();
  const prev = subMonths(now, 1);
  const current = countLateArrivalsInMonth(
    arrivals,
    now.getFullYear(),
    now.getMonth()
  );
  const previous = countLateArrivalsInMonth(
    arrivals,
    prev.getFullYear(),
    prev.getMonth()
  );
  return { current, previous, delta: current - previous };
}

function averageArrivalMinutes(arrivals: LateArrival[]): number | null {
  if (arrivals.length === 0) return null;
  const total = arrivals.reduce(
    (sum, a) => sum + parseTimeToMinutes(a.arrival_time),
    0
  );
  return Math.round(total / arrivals.length);
}

export function averageArrivalTimeLabel(arrivals: LateArrival[]): string | null {
  const avg = averageArrivalMinutes(arrivals);
  if (avg == null) return null;
  const h = Math.floor(avg / 60);
  const m = avg % 60;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
}

export function monthOverMonthArrivalImprovement(arrivals: LateArrival[]) {
  const now = new Date();
  const prev = subMonths(now, 1);
  const thisMonth = arrivals.filter((a) => {
    const d = parseISO(a.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const lastMonth = arrivals.filter((a) => {
    const d = parseISO(a.date);
    return d.getFullYear() === prev.getFullYear() && d.getMonth() === prev.getMonth();
  });
  const currentAvg = averageArrivalMinutes(thisMonth);
  const previousAvg = averageArrivalMinutes(lastMonth);
  if (currentAvg == null || previousAvg == null) return null;
  return previousAvg - currentAvg;
}

export interface DailyLateOffset {
  date: string;
  offsetMinutes: number;
  hasEntry: boolean;
}

export function getDailyLateOffsetTrend(
  arrivals: LateArrival[],
  days = 30
): DailyLateOffset[] {
  const end = new Date();
  const result: DailyLateOffset[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const day = subDays(end, i);
    const dateStr = format(day, "yyyy-MM-dd");
    const dayArrivals = arrivals.filter((a) => a.date === dateStr);
    const offsetMinutes =
      dayArrivals.length > 0
        ? Math.max(...dayArrivals.map((a) => lateOffsetMinutes(a.arrival_time)))
        : 0;

    result.push({
      date: dateStr,
      offsetMinutes,
      hasEntry: dayArrivals.length > 0,
    });
  }

  return result;
}
