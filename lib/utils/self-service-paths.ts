import type { UserRole } from "@/lib/types/database";

export type SelfServicePaths = {
  dashboard: string;
  leaves: string;
  attendance: string;
};

const PATHS: Record<UserRole, SelfServicePaths | null> = {
  employee: {
    dashboard: "/employee",
    leaves: "/employee/leaves",
    attendance: "/employee/late",
  },
  intern: {
    dashboard: "/employee",
    leaves: "/employee/leaves",
    attendance: "/employee/late",
  },
  team_lead: {
    dashboard: "/team-lead",
    leaves: "/team-lead/leaves",
    attendance: "/team-lead/attendance",
  },
  manager: {
    dashboard: "/manager",
    leaves: "/manager/leaves",
    attendance: "/manager/attendance",
  },
  admin: null,
};

export function getSelfServicePaths(role: UserRole): SelfServicePaths | null {
  return PATHS[role];
}
