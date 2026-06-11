import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { TeamDirectory } from "@/components/admin/team-directory";
import {
  getTeamProfilesCount,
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

  const [{ profiles, filteredCount }, totalCount] = await Promise.all([
    searchTeamProfiles(filters),
    getTeamProfilesCount(),
  ]);

  return (
    <>
      <Header title="Team" />
      <div className="p-6 lg:p-8">
        <Suspense fallback={null}>
          <TeamDirectory
            users={profiles}
            totalCount={totalCount}
            filteredCount={filteredCount}
            filters={filters}
            currentUserId={profile.id}
          />
        </Suspense>
      </div>
    </>
  );
}
