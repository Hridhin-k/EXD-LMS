import { Header } from "@/components/layout/header";
import { InviteForm } from "@/components/admin/invite-form";
import { InvitationsTable } from "@/components/admin/invitations-table";
import { getInvitations } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminInvitesPage() {
  await requireRole("admin");
  const invitations = await getInvitations();

  return (
    <>
      <Header
        title="Invitations"
        description="Invite team members by email with role and department assignment"
      />
      <div className="space-y-8 p-6 lg:p-8">
        <InviteForm />
        <InvitationsTable invitations={invitations} />
      </div>
    </>
  );
}
