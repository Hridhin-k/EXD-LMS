export const DEPARTMENTS = [
  { value: "explaineddigital" as const, label: "Explained Digital" },
  { value: "the_better_agency" as const, label: "The Better Agency" },
] as const;

export type Department = (typeof DEPARTMENTS)[number]["value"];

/** @deprecated Use DEPARTMENTS */
export const WINGS = DEPARTMENTS;

export const ROLES = [
  { value: "admin" as const, label: "Admin" },
  { value: "manager" as const, label: "Manager" },
  { value: "team_lead" as const, label: "Team Lead" },
  { value: "employee" as const, label: "Employee" },
  { value: "intern" as const, label: "Intern" },
] as const;

export const DEPARTMENT_ROLES = [
  "manager",
  "team_lead",
  "employee",
  "intern",
] as const;

export const MANAGER_LEAD_EXCLUSIVE_MESSAGE =
  "The same person cannot be both manager and team lead of a team.";

/** Google Sheet (or Form) URL for UAT feedback — set NEXT_PUBLIC_FEEDBACK_SHEET_URL */
export const FEEDBACK_SHEET_URL =
  process.env.NEXT_PUBLIC_FEEDBACK_SHEET_URL ?? "";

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
  team_lead: "/team-lead",
  employee: "/employee",
  intern: "/employee",
} as const;

export const ROLE_RANK: Record<
  (typeof ROLES)[number]["value"],
  number
> = {
  admin: 0,
  manager: 1,
  team_lead: 2,
  employee: 3,
  intern: 3,
};

/** Suggested team types — use `other` with a custom name for anything else. */
export const TEAM_TYPES = [
  { value: "developers" as const, label: "Developers" },
  { value: "testers" as const, label: "Testers" },
  { value: "ui_ux_designers" as const, label: "UX / UI Designers" },
  { value: "team_designers" as const, label: "Designers" },
  { value: "digital_marketing" as const, label: "Digital Marketing" },
  { value: "content_writers" as const, label: "Content Writers" },
  { value: "other" as const, label: "Custom team" },
] as const;

export const TEAM_TYPES_BY_DEPARTMENT: Record<
  Department,
  readonly (typeof TEAM_TYPES)[number]["value"][]
> = {
  explaineddigital: [
    "developers",
    "testers",
    "ui_ux_designers",
    "team_designers",
    "other",
  ],
  the_better_agency: [
    "content_writers",
    "team_designers",
    "digital_marketing",
    "other",
  ],
};

export function teamTypeOptionsForDepartment(department: Department) {
  const allowed = new Set(TEAM_TYPES_BY_DEPARTMENT[department]);
  return TEAM_TYPES.filter((t) => allowed.has(t.value));
}
