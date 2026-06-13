import { Suspense } from "react";
import { Header } from "@/components/layout/header";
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
    <>
      <Header
        title="Teams"
        description="View and manage members on teams you oversee."
      />
      <div className="p-6 lg:p-8">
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
      </div>
    </>
  );
}
