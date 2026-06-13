import { Suspense } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { ManagerTeamsDirectory } from "@/components/manager/manager-teams-directory";
import { getTeamsWithDetails } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import { departmentLabel } from "@/lib/utils/format";

export default async function ManagerTeamsPage() {
  const profile = await requireRole("manager");
  const teams = await getTeamsWithDetails(
    profile.department_id ?? undefined,
    profile.id
  );

  return (
    <PageShell
      title="Teams"
      description="View and manage members on teams you oversee."
    >
      <Suspense fallback={null}>
        <ManagerTeamsDirectory
          teams={teams}
          departmentLabel={
            profile.department_id
              ? departmentLabel(profile.department_id)
              : "your department"
          }
        />
      </Suspense>
    </PageShell>
  );
}
