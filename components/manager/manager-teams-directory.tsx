"use client";

import type { TeamWithDetails } from "@/lib/types/database";
import { TeamsList } from "@/components/admin/teams-list";

interface ManagerTeamsDirectoryProps {
  teams: TeamWithDetails[];
  departmentLabel: string;
}

export function ManagerTeamsDirectory({
  teams,
  departmentLabel: departmentName,
}: ManagerTeamsDirectoryProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <p className="text-sm text-muted">
        Manage rosters for teams you oversee in {departmentName}. Assign or
        move members, and promote employees to team lead. Only admins can delete
        users or teams.
      </p>

      <TeamsList teams={teams} department="all" mode="manager" />

      <p className="text-sm text-muted">
        {teams.length} team{teams.length !== 1 ? "s" : ""} under your management
      </p>
    </div>
  );
}
