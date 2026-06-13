"use client";

import { useMemo, useState } from "react";
import type { Department, TeamWithDetails } from "@/lib/types/database";
import { TeamCard } from "@/components/admin/team-card";
import { TeamManageDialog } from "@/components/admin/team-manage-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils/cn";
import { departmentLabel } from "@/lib/utils/format";

interface TeamsListProps {
  teams: TeamWithDetails[];
  department: Department | "all";
  mode?: "admin" | "manager";
}

export function TeamsList({
  teams,
  department,
  mode = "admin",
}: TeamsListProps) {
  const [manageTeamId, setManageTeamId] = useState<string | null>(null);

  const manageTeam = useMemo(
    () => teams.find((team) => team.id === manageTeamId) ?? null,
    [teams, manageTeamId]
  );

  const filtered =
    department === "all"
      ? teams
      : teams.filter((t) => t.department_id === department);

  if (filtered.length === 0) {
    return (
      <EmptyState
        title={mode === "manager" ? "No teams assigned" : "No teams yet"}
        description={
          mode === "manager"
            ? "You are not assigned as manager on any team yet. Contact an admin."
            : department === "all"
              ? "Create a team to organize managers, team leads, and members."
              : `No teams in ${departmentLabel(department)} yet.`
        }
      />
    );
  }

  const manageLabel = mode === "manager" ? "Roster" : "Manage";

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((team, index) => (
          <div
            key={team.id}
            className={cn("animate-card-enter relative")}
            style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
          >
            <TeamCard
              team={team}
              manageLabel={manageLabel}
              onManage={() => setManageTeamId(team.id)}
              className="min-h-[15rem]"
            />
          </div>
        ))}
      </div>

      {manageTeam && (
        <TeamManageDialog
          team={manageTeam}
          open={Boolean(manageTeam)}
          mode={mode}
          onOpenChange={(open) => {
            if (!open) setManageTeamId(null);
          }}
        />
      )}
    </>
  );
}
