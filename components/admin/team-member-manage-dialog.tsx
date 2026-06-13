"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mail, Shield } from "lucide-react";
import { getMemberAttendanceStats } from "@/lib/actions/member-stats";
import { updateUser } from "@/lib/actions/users";
import { DEPARTMENTS, ROLES } from "@/lib/constants";
import type {
  Department,
  Profile,
  ProfileStatus,
  Team,
  UserRole,
} from "@/lib/types/database";

const NO_TEAM = "__none__";
import type { MemberAttendanceStats } from "@/lib/utils/member-attendance-stats";
import {
  MemberAttendanceInsights,
  MemberAttendanceInsightsSkeleton,
} from "@/components/admin/member-attendance-insights";
import { MemberPersonalInfo } from "@/components/admin/member-personal-info";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { UserAvatar } from "@/components/ui/user-avatar";
import { departmentLabel, roleLabel } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { toast } from "@/lib/utils/toast";

const STATUSES = [
  { value: "active" as const, label: "Active" },
  { value: "inactive" as const, label: "Inactive" },
  { value: "suspended" as const, label: "Suspended" },
];

const STATUS_COLORS: Record<ProfileStatus, string> = {
  active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  inactive: "bg-surface-muted text-muted border-border",
  suspended: "bg-red-100 text-red-800 border-red-200",
};

interface TeamMemberManageDialogProps {
  user: Profile;
  teams: Team[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TeamMemberManageDialog({
  user,
  teams,
  open,
  onOpenChange,
}: TeamMemberManageDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<MemberAttendanceStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const isAdmin = user.role === "admin";
  const needsTeam = user.role === "team_lead";
  const canAssignTeam =
    user.role === "team_lead" ||
    user.role === "employee" ||
    user.role === "intern";
  const departmentTeams = teams.filter(
    (t) => t.department_id === user.department_id
  );

  useEffect(() => {
    if (!open) {
      setStats(null);
      return;
    }

    let cancelled = false;
    setStatsLoading(true);

    getMemberAttendanceStats(user.id).then((result) => {
      if (cancelled) return;
      if ("stats" in result) setStats(result.stats);
      setStatsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [open, user.id]);

  function save(input: Parameters<typeof updateUser>[0]) {
    setError(null);
    startTransition(async () => {
      const result = await updateUser(input);
      if (result?.error) {
        setError(result.error);
        toast.error("Could not save changes", result.error);
        return;
      }
      toast.success("Member updated");
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-none overflow-visible p-0 sm:w-[min(calc(100vw-2rem),72rem)]"
        aria-describedby="manage-member-description"
      >
        <div className="border-b border-border bg-surface-elevated px-6 pb-5 pt-6">
          <DialogHeader className="mb-0">
            <div className="flex flex-wrap items-start gap-4 pr-8">
              <UserAvatar
                name={user.full_name}
                avatarUrl={user.avatar_url}
                size="lg"
                className="ring-2 ring-surface-muted"
              />
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-xl text-foreground">
                  {user.full_name}
                </DialogTitle>
                <DialogDescription
                  id="manage-member-description"
                  className="mt-1 flex items-center gap-1.5 text-sm"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  {user.email}
                </DialogDescription>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <span className="rounded-full border border-accent-container/25 bg-accent-container/10 px-2.5 py-0.5 text-xs font-bold text-accent-container">
                    {roleLabel(user.role)}
                  </span>
                  {!isAdmin && user.department_id && (
                    <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-muted">
                      {departmentLabel(user.department_id)}
                    </span>
                  )}
                  {isAdmin && (
                    <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-muted">
                      Organization-wide
                    </span>
                  )}
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                      STATUS_COLORS[user.status]
                    )}
                  >
                    {user.status}
                  </span>
                </div>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Body — 3 columns, fits without scroll on desktop */}
        <div className="grid gap-4 p-5 lg:grid-cols-12 lg:gap-5 lg:p-6">
          <div className="lg:col-span-3">
            <MemberPersonalInfo user={user} />
          </div>

          <div className="lg:col-span-6">
            {statsLoading && <MemberAttendanceInsightsSkeleton />}
            {stats && !statsLoading && (
              <MemberAttendanceInsights stats={stats} />
            )}
          </div>

          <div className="lg:col-span-3">
            <section className="flex h-full flex-col rounded-xl border border-border bg-surface-elevated p-4 micro-shadow">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-muted text-accent-container">
                  <Shield className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-foreground">
                  Access &amp; assignment
                </h3>
              </div>

              <div className="flex flex-1 flex-col gap-3">
                <Select
                  label="Role"
                  value={user.role}
                  options={ROLES}
                  onChange={(role: UserRole) =>
                    save({ userId: user.id, role })
                  }
                  disabled={isPending}
                />

                {!isAdmin ? (
                  <>
                    <Select
                      label="Department"
                      value={user.department_id ?? "explaineddigital"}
                      options={DEPARTMENTS}
                      onChange={(departmentId: Department) =>
                        save({ userId: user.id, departmentId })
                      }
                      disabled={isPending}
                    />
                    {canAssignTeam && (
                      <Select
                        label="Team"
                        value={user.team_id ?? (needsTeam ? "" : NO_TEAM)}
                        placeholder={
                          departmentTeams.length
                            ? needsTeam
                              ? "Select team"
                              : "Unassigned or select team"
                            : "No teams in department"
                        }
                        options={[
                          ...(!needsTeam
                            ? [{ value: NO_TEAM, label: "Unassigned" }]
                            : []),
                          ...departmentTeams.map((t) => ({
                            value: t.id,
                            label: t.name,
                          })),
                        ]}
                        onChange={(teamId: string) =>
                          save({
                            userId: user.id,
                            teamId: teamId === NO_TEAM ? null : teamId,
                          })
                        }
                        disabled={isPending || departmentTeams.length === 0}
                      />
                    )}
                  </>
                ) : (
                  <p className="rounded-lg border border-border bg-surface-muted px-3 py-2.5 text-xs text-muted">
                    Admins are organization-wide and are not assigned to a
                    department.
                  </p>
                )}

                <Select
                  label="Account status"
                  value={user.status}
                  options={STATUSES}
                  onChange={(status: ProfileStatus) =>
                    save({ userId: user.id, status })
                  }
                  disabled={isPending}
                />

                {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                  </p>
                )}

                <p
                  className={cn(
                    "mt-auto text-xs text-muted transition-opacity duration-200",
                    isPending ? "opacity-100" : "opacity-0"
                  )}
                  aria-live="polite"
                >
                  Saving changes…
                </p>
              </div>
            </section>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
