import { PageShell } from "@/components/layout/page-shell";
import { AccountSettings } from "@/components/profile/account-settings";
import { requireRole } from "@/lib/auth/require-role";

export default async function TeamLeadProfilePage() {
  const profile = await requireRole("team_lead");

  return (
    <PageShell
      title="Account"
      description="Update your profile and account preferences."
      variant="compact"
    >
      <AccountSettings profile={profile} />
    </PageShell>
  );
}
