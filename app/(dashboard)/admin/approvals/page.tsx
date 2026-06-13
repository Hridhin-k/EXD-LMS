import { Header } from "@/components/layout/header";
import { ApprovalQueue } from "@/components/manager/approval-queue";
import { getPendingLeaveRequests } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminApprovalsPage() {
  await requireRole("admin");
  const pending = await getPendingLeaveRequests();

  return (
    <>
      <Header
        title="Leave Approvals"
        description="Review pending leave requests across the organization"
      />
      <div className="p-8">
        <ApprovalQueue requests={pending} scope="organization" />
      </div>
    </>
  );
}
