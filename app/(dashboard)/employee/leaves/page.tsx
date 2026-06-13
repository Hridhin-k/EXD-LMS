import { PageShell } from "@/components/layout/page-shell";
import { LeaveRequestDialog } from "@/components/employee/leave-request-dialog";
import { LeaveRequestsWorkspace } from "@/components/employee/leave-requests-workspace";
import { getLeaveBalance, getMyLeaveRequests } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function EmployeeLeavesPage() {
  const profile = await requireRole("employee", "intern");

  const [requests, balance] = await Promise.all([
    getMyLeaveRequests(profile.id),
    getLeaveBalance(profile.id),
  ]);

  return (
    <PageShell
      title="My leave"
      description="Track submitted requests, filter by status, and check your balance."
      variant="workspace"
      actions={<LeaveRequestDialog balance={balance} />}
    >
      <LeaveRequestsWorkspace requests={requests} balance={balance} />
    </PageShell>
  );
}
