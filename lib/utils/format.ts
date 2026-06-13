import { format, parseISO } from "date-fns";
import {
  DEPARTMENTS,
  LEAVE_TYPES,
  LATE_ARRIVAL_STATUSES,
  REQUEST_STATUSES,
  ROLES,
  TEAM_TYPES,
} from "@/lib/constants";
import type {
  Department,
  LateArrivalStatus,
  LeaveType,
  RequestStatus,
  TeamType,
  UserRole,
} from "@/lib/types/database";

export function formatDate(date: string) {
  return format(parseISO(date), "MMM d, yyyy");
}

export function formatDateTime(date: string) {
  return format(parseISO(date), "MMM d, yyyy · h:mm a");
}

export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
}

export function departmentLabel(department: Department | null | undefined) {
  if (!department) return "Organization-wide";
  return DEPARTMENTS.find((d) => d.value === department)?.label ?? department;
}

/** @deprecated Use departmentLabel */
export const wingLabel = departmentLabel;

export function roleLabel(role: UserRole) {
  return ROLES.find((r) => r.value === role)?.label ?? role;
}

export function teamTypeLabel(type: TeamType | null | undefined) {
  if (!type) return "—";
  return TEAM_TYPES.find((t) => t.value === type)?.label ?? type;
}

export function leaveTypeLabel(type: LeaveType) {
  return LEAVE_TYPES.find((t) => t.value === type)?.label ?? type;
}

export function requestStatusLabel(status: RequestStatus) {
  return REQUEST_STATUSES.find((s) => s.value === status)?.label ?? status;
}

export function lateStatusLabel(status: LateArrivalStatus) {
  return LATE_ARRIVAL_STATUSES.find((s) => s.value === status)?.label ?? status;
}

/** Opens Gmail compose in the browser for the given address. */
export function gmailComposeUrl(email: string) {
  const params = new URLSearchParams({ view: "cm", to: email });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
