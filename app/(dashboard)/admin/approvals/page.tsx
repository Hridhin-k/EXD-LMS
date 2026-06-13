import { PageShell } from "@/components/layout/page-shell";
import { ApprovalQueue } from "@/components/manager/approval-queue";
import { getPendingLeaveRequests } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminApprovalsPage() {
  await requireRole("admin");
  const pending = await getPendingLeaveRequests();

  return (
    <PageShell
      title="Leave Approvals"
      description="Review pending leave requests across the organization."
    >
      <ApprovalQueue requests={pending} scope="organization" />
    </PageShell>
  );
}
