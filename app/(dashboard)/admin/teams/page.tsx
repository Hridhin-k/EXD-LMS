import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { TeamsDirectory } from "@/components/admin/teams-directory";
import { getTeamsWithDetails } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminTeamsPage() {
  await requireRole("admin");
  const teams = await getTeamsWithDetails();

  return (
    <>
      <Header
        title="Teams"
        description="Organize departments into teams with managers, leads, and members."
      />
      <div className="p-6 lg:p-8">
        <Suspense fallback={null}>
          <TeamsDirectory teams={teams} />
        </Suspense>
      </div>
    </>
  );
}
