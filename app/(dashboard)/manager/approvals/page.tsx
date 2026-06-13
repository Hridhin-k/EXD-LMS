import { PageShell } from "@/components/layout/page-shell";
import { ApprovalQueue } from "@/components/manager/approval-queue";
import { getPendingLeaveRequestsForScope } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function ManagerApprovalsPage() {
  const profile = await requireRole("manager");
  const pending = await getPendingLeaveRequestsForScope(profile);

  return (
    <PageShell
      title="Leave Approvals"
      description="Review and action pending leave requests from your teams."
    >
      <ApprovalQueue requests={pending} scope="team" />
    </PageShell>
  );
}
