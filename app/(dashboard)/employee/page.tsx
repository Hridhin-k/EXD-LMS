import { Header } from "@/components/layout/header";
import { LeaveBalanceCards } from "@/components/leaves/leave-balance-cards";
import { LeaveRequestList } from "@/components/leaves/leave-request-list";
import { LateArrivalList } from "@/components/late/late-arrival-list";
import {
  getLeaveBalance,
  getMyLateArrivals,
  getMyLeaveRequests,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function EmployeeDashboardPage() {
  const profile = await requireRole("employee", "intern");

  const [balance, leaveRequests, lateArrivals] = await Promise.all([
    getLeaveBalance(profile.id),
    getMyLeaveRequests(profile.id),
    getMyLateArrivals(profile.id),
  ]);

  return (
    <>
      <Header
        title="Overview"
        description="Your leave balances and recent activity"
      />
      <div className="space-y-8 p-8">
        {balance && <LeaveBalanceCards balance={balance} />}
        <LeaveRequestList
          requests={leaveRequests.slice(0, 5)}
          title="Recent Leave Requests"
        />
        <LateArrivalList
          arrivals={lateArrivals.slice(0, 5)}
          title="Recent Late Arrivals"
        />
      </div>
    </>
  );
}
