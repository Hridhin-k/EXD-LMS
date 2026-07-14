import type { Department } from "@/lib/types/database";
import { departmentLabel, formatTime } from "@/lib/utils/format";

export const DEPARTMENT_WORK_START_TIMES: Record<Department, string> = {
  explaineddigital: "09:30",
  the_better_agency: "10:00",
};

export function getDepartmentWorkStartTime(
  department: Department | null | undefined
) {
  return department
    ? (DEPARTMENT_WORK_START_TIMES[department] ?? "09:30")
    : "09:30";
}

export function getDepartmentWorkStartSummary() {
  return [
    `Development (${departmentLabel("explaineddigital")}): ${formatTime(
      DEPARTMENT_WORK_START_TIMES.explaineddigital
    )}`,
    `Marketing (${departmentLabel("the_better_agency")}): ${formatTime(
      DEPARTMENT_WORK_START_TIMES.the_better_agency
    )}`,
  ].join(" · ");
}
