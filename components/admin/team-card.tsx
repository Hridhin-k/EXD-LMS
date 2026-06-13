"use client";

import { Settings2, Users } from "lucide-react";
import type { Department, TeamWithDetails } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { departmentLabel } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface TeamCardProps {
  team: TeamWithDetails;
  onManage: () => void;
  manageLabel?: string;
  className?: string;
}

function cardTint(departmentId: Department) {
  if (departmentId === "the_better_agency") {
    return "border-warning/12 surface-tint-warning";
  }
  return "border-accent-container/12 surface-tint-accent";
}

export function TeamCard({
  team,
  onManage,
  manageLabel = "Manage",
  className,
}: TeamCardProps) {
  return (
    <article
      className={cn(
        "app-card group relative flex h-full flex-col rounded-lg border bg-surface-elevated p-5 transition-colors hover:border-accent-container/40",
        cardTint(team.department_id),
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted/60 text-accent-container transition-transform group-hover:scale-105",
            team.department_id === "the_better_agency" && "text-warning"
          )}
        >
          <Users className="h-5 w-5" />
        </div>
        <Badge variant="default">
          {team.member_count} on roster
        </Badge>
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground">
          {team.name}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {departmentLabel(team.department_id)}
        </p>

        <dl className="mt-4 space-y-2 border-t border-border-subtle pt-4 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-muted">Manager</dt>
            <dd className="truncate text-right font-medium text-foreground">
              {team.manager.full_name}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted">Team lead</dt>
            <dd className="truncate text-right font-medium text-foreground">
              {team.team_lead?.full_name ?? "—"}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex shrink-0 justify-end border-t border-border-subtle pt-4">
        <button
          type="button"
          onClick={onManage}
          className="flex h-9 items-center gap-2 rounded-md bg-surface-muted px-3 text-sm font-medium text-muted transition-colors hover:bg-accent-container hover:text-accent-foreground"
          aria-label={`${manageLabel} ${team.name}`}
        >
          <Settings2 className="h-4 w-4" />
          {manageLabel}
        </button>
      </div>
    </article>
  );
}
