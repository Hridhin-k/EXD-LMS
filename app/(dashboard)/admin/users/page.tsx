import { Suspense } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { TeamDirectory } from "@/components/admin/team-directory";
import {
  getTeamProfilesCount,
  getTeams,
  searchTeamProfiles,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import { parseTeamDirectorySearchParams } from "@/lib/team-directory";

interface AdminUsersPageProps {
  searchParams: Promise<{
    q?: string;
    department?: string;
    sort?: string;
    manage?: string;
  }>;
}

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const profile = await requireRole("admin");
  const raw = await searchParams;
  const filters = parseTeamDirectorySearchParams(raw);

  const [{ profiles, filteredCount }, totalCount, teams] = await Promise.all([
    searchTeamProfiles(filters),
    getTeamProfilesCount(),
    getTeams(),
  ]);

  return (
    <PageShell
      title="Members"
      description="Manage and connect with personnel across your organization."
    >
      <Suspense fallback={null}>
        <TeamDirectory
          users={profiles}
          teams={teams}
          totalCount={totalCount}
          filteredCount={filteredCount}
          filters={filters}
          currentUserId={profile.id}
        />
      </Suspense>
    </PageShell>
  );
}
