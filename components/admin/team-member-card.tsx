"use client";

import { Mail, Settings2 } from "lucide-react";
import type { CompanyWing, Profile, UserRole } from "@/lib/types/database";
import { UserAvatar } from "@/components/ui/user-avatar";
import { gmailComposeUrl, roleLabel } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const DEPARTMENT_BADGE: Record<CompanyWing, string> = {
  development: "DEV",
  marketing: "MKT",
};

function isLeadership(role: UserRole) {
  return role === "admin" || role === "manager";
}

function avatarRing(user: Profile) {
  if (user.role === "admin") return "border-border";
  if (user.wing === "marketing") return "border-accent-container/40";
  if (user.wing === "development") return "border-accent-container";
  return "border-border";
}

interface TeamMemberCardProps {
  user: Profile;
  isCurrentUser: boolean;
  onManage?: () => void;
  className?: string;
}

export function TeamMemberCard({
  user,
  isCurrentUser,
  onManage,
  className,
}: TeamMemberCardProps) {
  const isActive = user.status === "active";
  const canManage = !isCurrentUser && Boolean(onManage);
  const isAdmin = user.role === "admin";

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col items-center rounded-xl border border-border bg-surface-elevated p-5 text-center micro-shadow",
        "transition-premium hover-lift",
        "hover:border-accent-container/50 hover:shadow-elevated",
        !isActive && "opacity-90",
        className
      )}
    >
      {isActive && (
        <span
          className="absolute right-4 top-4 flex h-3 w-3"
          title="Active"
        >
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-tertiary opacity-50" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-tertiary" />
        </span>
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
        {!isAdmin && user.wing && (
          <span
            title={user.wing}
            className={cn(
              "absolute -bottom-0.5 right-0 rounded-full border border-surface-elevated px-1.5 py-0.5 text-[10px] font-bold",
              user.wing === "development"
                ? "bg-accent-container text-accent-foreground"
                : "bg-surface-muted text-muted"
            )}
          >
            {DEPARTMENT_BADGE[user.wing]}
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
          {isAdmin ? "Organization-wide" : "\u00A0"}
        </p>
        <p className="mt-1 w-full truncate px-1 text-sm text-muted">
          {user.email}
        </p>
      </div>

      <div className="mt-4 flex w-full shrink-0 justify-center gap-2 border-t border-border-subtle pt-4">
        <a
          href={gmailComposeUrl(user.email)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-muted text-muted transition-colors hover:bg-accent-container hover:text-accent-foreground"
          aria-label={`Email ${user.full_name} in Gmail`}
        >
          <Mail className="h-4 w-4" />
        </a>
        {canManage && (
          <button
            type="button"
            onClick={onManage}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-muted text-muted transition-colors hover:bg-accent-container hover:text-accent-foreground"
            aria-label={`Manage ${user.full_name}`}
          >
            <Settings2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  );
}
