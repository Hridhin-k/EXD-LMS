import Link from "next/link";
import { Suspense } from "react";
import { UserPlus } from "lucide-react";
import type { Profile } from "@/lib/types/database";
import {
  buildTeamDirectoryUrl,
  type TeamDirectoryParams,
} from "@/lib/team-directory";
import { TeamDirectoryFilters } from "@/components/admin/team-directory-filters";
import { TeamDirectoryGrid } from "@/components/admin/team-directory-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

interface TeamDirectoryProps {
  users: Profile[];
  totalCount: number;
  filteredCount: number;
  filters: TeamDirectoryParams;
  currentUserId: string;
}

export function TeamDirectory({
  users,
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
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Team Directory
          </h1>
          <p className="mt-1 text-base text-muted">
            Manage and connect with personnel across your organization.
          </p>
        </div>
        <Button asChild className="gap-2 micro-shadow">
          <Link href="/admin/invites">
            <UserPlus className="h-4 w-4" />
            Invite Member
          </Link>
        </Button>
      </div>

      <Suspense fallback={null}>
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
        <div className="rounded-xl border border-border bg-surface-elevated p-12 micro-shadow">
          <EmptyState
            title="No team members found"
            description={
              filters.q || filters.department !== "all"
                ? "Try adjusting your search or department filter."
                : "Invite members to populate your team directory."
            }
          />
        </div>
      ) : (
        <>
          <TeamDirectoryGrid
            users={users}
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
