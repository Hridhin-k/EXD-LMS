import Link from "next/link";
import { Suspense } from "react";
import { UserPlus } from "lucide-react";
import type { Profile, Team } from "@/lib/types/database";
import {
  buildTeamDirectoryUrl,
  type TeamDirectoryParams,
} from "@/lib/team-directory";
import { TeamDirectoryFilters } from "@/components/admin/team-directory-filters";
import { TeamDirectoryGrid } from "@/components/admin/team-directory-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface TeamDirectoryProps {
  users: Profile[];
  teams: Team[];
  totalCount: number;
  filteredCount: number;
  filters: TeamDirectoryParams;
  currentUserId: string;
}

export function TeamDirectory({
  users,
  teams,
  totalCount,
  filteredCount,
  filters,
  currentUserId,
}: TeamDirectoryProps) {
  const showAdminNote =
    filters.department !== "all" &&
    filters.department !== undefined;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex justify-end">
        <Button asChild className="gap-2 micro-shadow">
          <Link href="/admin/invites">
            <UserPlus className="h-4 w-4" />
            Invite Member
          </Link>
        </Button>
      </div>

      <Suspense
        fallback={
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <Skeleton className="h-11 w-full max-w-md rounded-xl" />
            <Skeleton className="h-10 w-48 rounded-lg" />
          </div>
        }
      >
        <TeamDirectoryFilters filters={filters} />
      </Suspense>

      {showAdminNote && (
        <p className="text-sm text-muted">
          Admins are organization-wide and are not assigned to a department. They
          appear only under{" "}
          <Link
            href={buildTeamDirectoryUrl({ ...filters, department: "all" })}
            className="font-semibold text-accent-container underline"
          >
            All Departments
          </Link>
          .
        </p>
      )}

      {users.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface-elevated p-12 micro-shadow">
          <EmptyState
            title="No members found"
            description={
              filters.q || filters.department !== "all"
                ? "Try adjusting your search or department filter."
                : "Invite members to get started."
            }
          />
        </div>
      ) : (
        <>
          <TeamDirectoryGrid
            users={users}
            teams={teams}
            currentUserId={currentUserId}
          />

          <div className="flex items-center justify-between border-t border-border-subtle pt-6">
            <p className="text-sm text-muted">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {filteredCount}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">{totalCount}</span>{" "}
              member{totalCount !== 1 ? "s" : ""}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
