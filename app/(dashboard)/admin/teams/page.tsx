import { Suspense } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { TeamsDirectory } from "@/components/admin/teams-directory";
import { getTeamsWithDetails } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminTeamsPage() {
  await requireRole("admin");
  const teams = await getTeamsWithDetails();

  return (
    <PageShell
      title="Teams"
      description="Organize departments into teams with managers, leads, and members."
    >
      <Suspense fallback={null}>
        <TeamsDirectory teams={teams} />
      </Suspense>
    </PageShell>
  );
}
