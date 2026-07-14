"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { DEPARTMENTS } from "@/lib/constants";
import type { Department, TeamWithDetails } from "@/lib/types/database";
import { CreateTeamForm } from "@/components/admin/create-team-form";
import { TeamsList } from "@/components/admin/teams-list";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { departmentLabel } from "@/lib/utils/format";

interface TeamsDirectoryProps {
  teams: TeamWithDetails[];
}

export function TeamsDirectory({ teams }: TeamsDirectoryProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const department =
    (searchParams.get("department") as Department | "all" | null) ?? "all";
  const [showCreate, setShowCreate] = useState(false);

  const filtered =
    department === "all"
      ? teams
      : teams.filter((t) => t.department_id === department);

  function setDepartment(next: Department | "all") {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") params.delete("department");
    else params.set("department", next);
    router.push(`/admin/teams${params.size ? `?${params}` : ""}`);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <nav
          className="flex flex-wrap gap-0 border-b border-border"
          aria-label="Filter by department"
        >
          <button
            type="button"
            onClick={() => setDepartment("all")}
            className={cn(
              "border-b-2 px-4 py-2.5 text-sm font-medium transition-colors -mb-px",
              department === "all"
                ? "border-accent-container text-accent-container"
                : "border-transparent text-muted hover:text-foreground"
            )}
          >
            All
          </button>
          {DEPARTMENTS.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setDepartment(d.value)}
              className={cn(
                "border-b-2 px-4 py-2.5 text-sm font-medium transition-colors -mb-px",
                department === d.value
                  ? "border-accent-container text-accent-container"
                  : "border-transparent text-muted hover:text-foreground"
              )}
            >
              {d.label}
            </button>
          ))}
        </nav>

        <Button
          type="button"
          size="sm"
          variant={showCreate ? "secondary" : "primary"}
          className="shrink-0 gap-1.5"
          onClick={() => setShowCreate((v) => !v)}
        >
          {!showCreate && <Plus className="h-4 w-4" />}
          {showCreate ? "Close" : "New team"}
        </Button>
      </div>

      {showCreate && (
        <section className="rounded-lg border border-border bg-surface-elevated px-5 py-5">
          <h2 className="text-sm font-semibold text-foreground">New team</h2>
          <p className="mt-1 text-xs text-muted">
            Set up leadership and members now, or leave blank and configure
            later from team settings.
          </p>
          <div className="mt-4">
            <CreateTeamForm
              onSuccess={() => setShowCreate(false)}
              onCancel={() => setShowCreate(false)}
            />
          </div>
        </section>
      )}

      <TeamsList teams={teams} department={department} />

      <p className="text-sm text-muted">
        {filtered.length} team{filtered.length !== 1 ? "s" : ""}
        {department !== "all"
          ? ` in ${departmentLabel(department)}`
          : " across all departments"}
      </p>
    </div>
  );
}
