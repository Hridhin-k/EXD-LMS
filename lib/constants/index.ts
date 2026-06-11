export const DEPARTMENTS = [
  { value: "development" as const, label: "Development" },
  { value: "marketing" as const, label: "Marketing" },
] as const;

/** @deprecated Use DEPARTMENTS — kept for DB field `wing` compatibility */
export const WINGS = DEPARTMENTS;

export const ROLES = [
  { value: "admin" as const, label: "Admin" },
  { value: "manager" as const, label: "Manager" },
  { value: "employee" as const, label: "Employee" },
  { value: "intern" as const, label: "Intern" },
] as const;

export const DEPARTMENT_ROLES = ["manager", "employee", "intern"] as const;

export const LEAVE_TYPES = [
  { value: "casual" as const, label: "Casual Leave" },
  { value: "sick" as const, label: "Sick Leave" },
  { value: "annual" as const, label: "Annual Leave" },
] as const;

export const REQUEST_STATUSES = [
  { value: "pending" as const, label: "Pending" },
  { value: "approved" as const, label: "Approved" },
  { value: "rejected" as const, label: "Rejected" },
] as const;

export const LATE_ARRIVAL_STATUSES = [
  { value: "reported" as const, label: "Reported" },
  { value: "acknowledged" as const, label: "Acknowledged" },
] as const;

export const DEFAULT_LEAVE_BALANCES = {
  casual: 12,
  sick: 10,
  annual: 20,
} as const;

export const OFFICE_START_TIME = "09:00";

export const ROLE_DASHBOARD_PATHS = {
  admin: "/admin",
  manager: "/manager",
  employee: "/employee",
  intern: "/employee",
} as const;
