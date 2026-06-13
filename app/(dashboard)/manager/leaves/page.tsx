import { Header } from "@/components/layout/header";
import { LeaveRequestsWorkspace } from "@/components/employee/leave-requests-workspace";
import { getLeaveBalance, getMyLeaveRequests } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function ManagerLeavesPage() {
  const profile = await requireRole("manager");

  const [requests, balance] = await Promise.all([
    getMyLeaveRequests(profile.id),
    getLeaveBalance(profile.id),
  ]);

  return (
    <>
      <Header title="Leave Requests" />
      <div className="p-6 lg:p-8">
        <LeaveRequestsWorkspace requests={requests} balance={balance} />
      </div>
    </>
  );
}
