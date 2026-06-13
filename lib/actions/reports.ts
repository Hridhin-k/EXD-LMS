"use server";

import { format } from "date-fns";
import { getProfile } from "@/lib/auth/get-profile";
import {
  getAllProfiles,
  getLateArrivalsWithEmployees,
  getAllLeaveRequests,
} from "@/lib/data/queries";
import {
  departmentLabel,
  leaveTypeLabel,
  requestStatusLabel,
} from "@/lib/utils/format";
import { computeSpikeAlerts } from "@/lib/utils/spike-alerts";

function escapeCsv(value: string | number | null | undefined) {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function generateAttendanceReport() {
  const profile = await getProfile();
  if (!profile || !["admin", "manager"].includes(profile.role)) {
    return { error: "Unauthorized" };
  }

  const [arrivals, leaves, profiles] = await Promise.all([
    getLateArrivalsWithEmployees(),
    getAllLeaveRequests(),
    getAllProfiles(),
  ]);

  const scopedArrivals =
    profile.role === "manager"
      ? arrivals.filter(
          (a) => a.employee.department_id === profile.department_id
        )
      : arrivals;

  const scopedLeaves =
    profile.role === "manager"
      ? leaves.filter((l) => {
          const emp = profiles.find((p) => p.id === l.employee_id);
          return emp?.department_id === profile.department_id;
        })
      : leaves;

  const alerts = computeSpikeAlerts(scopedArrivals);
  const generatedAt = format(new Date(), "yyyy-MM-dd HH:mm");
  const filename = `attendance-report-${format(new Date(), "yyyy-MM-dd")}.csv`;

  const lines: string[] = [
    "Attendance & Leave Report",
    `Generated,${generatedAt}`,
    `Scope,${profile.role === "admin" ? "Organization-wide" : departmentLabel(profile.department_id)}`,
    "",
    "=== Late Arrivals ===",
    "Employee,Email,Department,Date,Arrival Time,Reason,Status",
  ];

  for (const a of scopedArrivals) {
    lines.push(
      [
        escapeCsv(a.employee.full_name),
        escapeCsv(a.employee.email),
        escapeCsv(departmentLabel(a.employee.department_id)),
        escapeCsv(a.date),
        escapeCsv(a.arrival_time),
        escapeCsv(a.reason),
        escapeCsv(a.status),
      ].join(",")
    );
  }

  lines.push(
    "",
    "=== Leave Requests ===",
    "Employee,Department,Type,Start,End,Days,Status,Reason"
  );
  for (const l of scopedLeaves) {
    const emp = profiles.find((p) => p.id === l.employee_id);
    lines.push(
      [
        escapeCsv(emp?.full_name),
        escapeCsv(
          emp?.department_id ? departmentLabel(emp.department_id) : ""
        ),
        escapeCsv(leaveTypeLabel(l.leave_type)),
        escapeCsv(l.start_date),
        escapeCsv(l.end_date),
        escapeCsv(l.days_count),
        escapeCsv(requestStatusLabel(l.status)),
        escapeCsv(l.reason),
      ].join(",")
    );
  }

  if (alerts.length > 0) {
    lines.push("", "=== Spike Alerts ===", "Employee,Alert,Count");
    for (const alert of alerts) {
      lines.push(
        [
          escapeCsv(alert.name),
          escapeCsv(alert.message),
          escapeCsv(alert.count),
        ].join(",")
      );
    }
  }

  return {
    csv: lines.join("\n"),
    filename,
  };
}
