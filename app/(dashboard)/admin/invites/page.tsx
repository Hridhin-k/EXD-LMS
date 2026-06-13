import { PageShell } from "@/components/layout/page-shell";
import { InviteForm } from "@/components/admin/invite-form";
import { InvitationsTable } from "@/components/admin/invitations-table";
import { getInvitations } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminInvitesPage() {
  await requireRole("admin");
  const invitations = await getInvitations();

  return (
    <PageShell
      title="Invitations"
      description="Invite team members by email with role and department assignment."
    >
      <InviteForm />
      <InvitationsTable invitations={invitations} />
    </PageShell>
  );
}
