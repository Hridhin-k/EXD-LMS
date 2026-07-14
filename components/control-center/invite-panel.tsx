"use client";

import { useEffect, useState, useTransition } from "react";
import { Send, Shield, X } from "lucide-react";
import { sendInvitation } from "@/lib/actions/invitations";
import { fetchInviteTeamOptions } from "@/lib/actions/team-options";
import { DEPARTMENTS, ROLES } from "@/lib/constants";
import type { Department, Team, UserRole } from "@/lib/types/database";
import { emailValidationMessage } from "@/lib/utils/email";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const SUCCESS_ALERT_DURATION_MS = 5000;

export function InvitePanel() {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("employee");
  const [department, setDepartment] = useState<Department>("explaineddigital");
  const [teamId, setTeamId] = useState("");
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsByDepartment, setTeamsByDepartment] = useState<
    Partial<Record<Department, Team[]>>
  >({});
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const needsDepartment = role !== "admin";
  const needsTeam =
    role === "team_lead" || role === "employee" || role === "intern";
  const emailError = email ? emailValidationMessage(email) : null;

  useEffect(() => {
    if (!needsDepartment) {
      setTeams([]);
      setTeamId("");
      return;
    }

    const cachedTeams = teamsByDepartment[department];
    if (cachedTeams) {
      setTeams(cachedTeams);
      setTeamId(cachedTeams[0]?.id ?? "");
      setLoadingTeams(false);
      return;
    }

    let cancelled = false;
    setLoadingTeams(true);

    fetchInviteTeamOptions(department).then((options) => {
      if (cancelled) return;
      setTeams(options.teams);
      setTeamsByDepartment((current) => ({
        ...current,
        [department]: options.teams,
      }));
      setTeamId(options.teams[0]?.id ?? "");
      setLoadingTeams(false);
    });

    return () => {
      cancelled = true;
    };
  }, [department, needsDepartment, teamsByDepartment]);

  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => {
      setSuccess(false);
    }, SUCCESS_ALERT_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [success]);

  function handleRoleChange(newRole: UserRole) {
    setRole(newRole);
    if (newRole === "admin") {
      setDepartment("explaineddigital");
      setTeamId("");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const nextEmailError = emailValidationMessage(email);
    if (nextEmailError) {
      setError(nextEmailError);
      return;
    }

    startTransition(async () => {
      const result = await sendInvitation({
        email,
        role,
        departmentId: needsDepartment ? department : null,
        teamId: needsTeam ? teamId || null : null,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      setSuccess(true);
      setEmail("");
      setRole("employee");
      setDepartment("explaineddigital");
      setTeamId(teams[0]?.id ?? "");
    });
  }

  return (
    <div className="rounded-xl border border-border bg-surface-elevated p-6 micro-shadow">
      <div className="mb-5 flex items-center gap-2">
        <Shield className="h-5 w-5 text-accent-container" />
        <h2 className="text-base font-semibold text-foreground">
          Invite Personnel
        </h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          placeholder="colleague@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
            setSuccess(false);
          }}
          error={emailError ?? undefined}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Role"
            value={role}
            options={ROLES}
            onChange={handleRoleChange}
          />
          {needsDepartment ? (
            <Select
              label="Department"
              value={department}
              options={DEPARTMENTS}
              onChange={setDepartment}
            />
          ) : (
            <div className="flex flex-col justify-end">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Department
              </p>
              <p className="mt-2 text-sm text-muted-foreground">Org-wide</p>
            </div>
          )}
        </div>
        {needsTeam && needsDepartment && (
          <Select
            label="Team"
            value={teamId}
            placeholder={
              loadingTeams
                ? "Loading teams…"
                : teams.length
                  ? "Select team"
                  : "Create a team first"
            }
            options={teams.map((t) => ({ value: t.id, label: t.name }))}
            onChange={setTeamId}
            disabled={loadingTeams || teams.length === 0}
          />
        )}
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        {success && (
          <div
            className="flex items-center justify-between gap-3 rounded-lg bg-success-muted px-3 py-2 text-sm text-success"
            role="status"
          >
            <span>Invitation sent successfully.</span>
            <button
              type="button"
              onClick={() => setSuccess(false)}
              className="rounded-md p-1 text-success transition-colors hover:bg-success/10 focus:outline-none focus:ring-2 focus:ring-success/30"
              aria-label="Dismiss success message"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <Button
          type="submit"
          className="w-full"
          disabled={
            isPending ||
            !!emailError ||
            (needsTeam && needsDepartment && (!teamId || teams.length === 0))
          }
        >
          <Send className="h-4 w-4" />
          {isPending ? "Sending…" : "Send Invitation"}
        </Button>
      </form>
    </div>
  );
}
