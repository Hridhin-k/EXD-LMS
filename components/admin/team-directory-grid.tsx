"use client";

import { useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Profile, Team } from "@/lib/types/database";
import { TeamMemberCard } from "@/components/admin/team-member-card";
import { TeamMemberManageDialog } from "@/components/admin/team-member-manage-dialog";
import { cn } from "@/lib/utils/cn";

interface TeamDirectoryGridProps {
  users: Profile[];
  teams: Team[];
  currentUserId: string;
}

export function TeamDirectoryGrid({
  users,
  teams,
  currentUserId,
}: TeamDirectoryGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const manageId = searchParams.get("manage");

  const managingUser = useMemo(
    () => users.find((u) => u.id === manageId) ?? null,
    [users, manageId]
  );

  const setManageId = useCallback(
    (userId: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (userId) {
        params.set("manage", userId);
      } else {
        params.delete("manage");
      }
      const query = params.toString();
      router.push(query ? `/admin/users?${query}` : "/admin/users", {
        scroll: false,
      });
    },
    [router, searchParams]
  );

  const teamById = useMemo(
    () => new Map(teams.map((t) => [t.id, t.name])),
    [teams]
  );

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {users.map((user, index) => (
          <div
            key={user.id}
            className={cn("animate-card-enter relative")}
            style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
          >
            <TeamMemberCard
              user={user}
              isCurrentUser={user.id === currentUserId}
              teamName={user.team_id ? teamById.get(user.team_id) ?? null : null}
              onManage={
                user.id === currentUserId
                  ? undefined
                  : () => setManageId(user.id)
              }
              className="relative min-h-[16rem]"
            />
          </div>
        ))}
      </div>

      {managingUser && (
        <TeamMemberManageDialog
          user={managingUser}
          teams={teams}
          open
          onOpenChange={(open) => {
            if (!open) setManageId(null);
          }}
        />
      )}
    </>
  );
}
