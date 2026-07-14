import type {
  Database,
  Tables,
  TablesUpdate,
} from "./database.generated";

export type { TablesUpdate };

export type { Database };

export type UserRole = Database["public"]["Enums"]["user_role"];
export type Department = Database["public"]["Enums"]["department"];
/** @deprecated Use Department */
export type CompanyWing = Department;
export type TeamType = Database["public"]["Enums"]["team_type"];
export type LateLogSource = Database["public"]["Enums"]["late_log_source"];
export type ProfileStatus = Database["public"]["Enums"]["profile_status"];
export type LeaveType = Database["public"]["Enums"]["leave_type"];
export type RequestStatus = Database["public"]["Enums"]["request_status"];
export type LateArrivalStatus = Database["public"]["Enums"]["late_arrival_status"];

export type Profile = Tables<"profiles">;
export type Invitation = Tables<"invitations">;
export type Team = Tables<"teams">;

export type TeamPerson = Pick<Profile, "id" | "full_name" | "email" | "role"> & {
  department_id?: Profile["department_id"];
};

export type AssignableTeamMember = TeamPerson & {
  team_id: string | null;
  team_name?: string | null;
};

export type TeamWithDetails = Team & {
  manager: TeamPerson;
  team_lead: TeamPerson | null;
  members: TeamPerson[];
  member_count: number;
};
export type LeaveBalance = Tables<"leave_balances">;
export type LeaveRequest = Tables<"leave_requests">;
export type LateArrival = Tables<"late_arrivals">;

export type EmployeeSummary = Pick<
  Profile,
  "full_name" | "email" | "department_id"
>;

export interface LeaveRequestWithEmployee extends LeaveRequest {
  employee?: EmployeeSummary;
}

export interface LateArrivalWithEmployee extends LateArrival {
  employee?: EmployeeSummary;
}
