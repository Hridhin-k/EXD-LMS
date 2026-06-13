"use client";

import { Mail, Settings2 } from "lucide-react";
import type { Department, Profile, UserRole } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import { departmentLabel, gmailComposeUrl, roleLabel } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const DEPARTMENT_BADGE: Record<Department, string> = {
  explaineddigital: "ED",
  the_better_agency: "TBA",
};

function isLeadership(role: UserRole) {
  return role === "admin" || role === "manager" || role === "team_lead";
}

function avatarRing(user: Profile) {
  if (user.role === "admin") return "border-border";
  if (user.department_id === "the_better_agency") return "border-warning/40";
  if (user.department_id === "explaineddigital") return "border-accent-container";
  return "border-border";
}

interface TeamMemberCardProps {
  user: Profile;
  isCurrentUser: boolean;
  teamName?: string | null;
  onManage?: () => void;
  className?: string;
}

export function TeamMemberCard({
  user,
  isCurrentUser,
  teamName,
  onManage,
  className,
}: TeamMemberCardProps) {
  const isActive = user.status === "active";
  const canManage = !isCurrentUser && Boolean(onManage);
  const isAdmin = user.role === "admin";

  return (
    <article
      className={cn(
        "app-card group relative flex h-full flex-col items-center rounded-lg border bg-surface-elevated p-5 text-center",
        user.department_id === "the_better_agency"
          ? "border-warning/12 surface-tint-warning"
          : user.department_id === "explaineddigital"
            ? "border-accent-container/12 surface-tint-accent"
            : "border-border surface-tint-info",
        "transition-premium",
        "hover:border-accent-container/40",
        !isActive && "opacity-90",
        className
      )}
    >
      {isActive ? (
        <Badge
          variant="approved"
          className="absolute right-3 top-3 text-[10px]"
        >
          Active
        </Badge>
      ) : (
        <Badge
          variant="rejected"
          className="absolute right-3 top-3 text-[10px] capitalize"
        >
          {user.status}
        </Badge>
      )}

      <div className="relative mb-3 shrink-0">
        <UserAvatar
          name={user.full_name}
          avatarUrl={user.avatar_url}
          size="lg"
          ringClassName={cn(
            "border-2 p-0.5 transition-transform duration-200 group-hover:scale-105",
            avatarRing(user),
            !isActive && "grayscale"
          )}
        />
        {!isAdmin && user.department_id && (
          <span
            title={user.department_id}
            className={cn(
              "absolute -bottom-0.5 right-0 rounded-full border border-surface-elevated px-1.5 py-0.5 text-[10px] font-bold",
              user.department_id === "explaineddigital"
                ? "bg-accent-container text-accent-foreground"
                : "bg-warning-muted text-warning"
            )}
          >
            {DEPARTMENT_BADGE[user.department_id]}
          </span>
        )}
      </div>

      <div className="flex w-full flex-1 flex-col items-center justify-center">
        <h3 className="line-clamp-2 max-w-full px-1 text-base font-semibold leading-snug text-foreground">
          {user.full_name}
          {isCurrentUser && (
            <span className="ml-1 text-xs font-normal text-muted">(you)</span>
          )}
        </h3>
        <p
          className={cn(
            "mt-1 text-xs font-bold",
            isLeadership(user.role) ? "text-accent-container" : "text-muted"
          )}
        >
          {roleLabel(user.role)}
        </p>
        <p className="mt-1 min-h-[1rem] text-xs font-medium text-muted-foreground">
          {isAdmin
            ? "Organization-wide"
            : departmentLabel(user.department_id)}
        </p>
        {!isAdmin && teamName && (
          <p className="mt-0.5 text-xs text-muted">Team: {teamName}</p>
        )}
        {!isAdmin && !teamName && user.role !== "manager" && (
          <p className="mt-0.5 text-xs text-muted">No team assigned</p>
        )}
        <p className="mt-1 w-full truncate px-1 text-sm text-muted">
          {user.email}
        </p>
      </div>

      <div className="mt-4 flex w-full shrink-0 justify-center gap-2 border-t border-border-subtle pt-4">
        <a
          href={gmailComposeUrl(user.email)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-muted text-muted transition-colors hover:bg-accent-container hover:text-accent-foreground"
          aria-label={`Email ${user.full_name} in Gmail`}
        >
          <Mail className="h-4 w-4" />
        </a>
        {canManage && (
          <button
            type="button"
            onClick={onManage}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-muted text-muted transition-colors hover:bg-accent-container hover:text-accent-foreground"
            aria-label={`Manage ${user.full_name}`}
          >
            <Settings2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  );
}
