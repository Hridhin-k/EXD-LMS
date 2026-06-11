import type {
  Database,
  Tables,
  TablesUpdate,
} from "./database.generated";

export type { TablesUpdate };

export type { Database };

export type UserRole = Database["public"]["Enums"]["user_role"];
export type CompanyWing = Database["public"]["Enums"]["company_wing"];
export type ProfileStatus = Database["public"]["Enums"]["profile_status"];
export type LeaveType = Database["public"]["Enums"]["leave_type"];
export type RequestStatus = Database["public"]["Enums"]["request_status"];
export type LateArrivalStatus = Database["public"]["Enums"]["late_arrival_status"];

export type Profile = Tables<"profiles">;
export type Invitation = Tables<"invitations">;
export type LeaveBalance = Tables<"leave_balances">;
export type LeaveRequest = Tables<"leave_requests">;
export type LateArrival = Tables<"late_arrivals">;

export interface LeaveRequestWithEmployee extends LeaveRequest {
  employee?: Pick<Profile, "id" | "full_name" | "email" | "wing">;
}

export interface LateArrivalWithEmployee extends LateArrival {
  employee?: Pick<Profile, "id" | "full_name" | "email" | "wing">;
}
