import { Header } from "@/components/layout/header";
import { ApprovalQueue } from "@/components/manager/approval-queue";
import { getPendingLeaveRequests } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function ManagerApprovalsPage() {
  await requireRole("manager");
  const pending = await getPendingLeaveRequests();

  return (
    <>
      <Header
        title="Leave Approvals"
        description="Review and action pending leave requests from your department"
      />
      <div className="p-8">
        <ApprovalQueue requests={pending} />
      </div>
    </>
  );
}
