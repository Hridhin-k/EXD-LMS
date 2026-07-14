"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, UserPlus } from "lucide-react";
import {
  assignTeamMember,
  deleteTeam,
  removeTeamMember,
  unassignTeamMember,
  updateTeam,
} from "@/lib/actions/teams";
import {
  fetchManagerTeamOptions,
  fetchTeamManageOptions,
  fetchTeamWithDetails,
} from "@/lib/actions/team-options";
import { MANAGER_LEAD_EXCLUSIVE_MESSAGE } from "@/lib/constants";
import type { AssignableTeamMember, TeamPerson, TeamWithDetails } from "@/lib/types/database";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { departmentLabel, roleLabel } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { toast } from "@/lib/utils/toast";

const NO_LEAD = "__none__";
const NO_MANAGER = "__none__";

function assignableMemberLabel(member: AssignableTeamMember) {
  const base = `${member.full_name} (${roleLabel(member.role)})`;
  if (!member.team_id) return `${base} — unassigned`;
  if (member.team_name) return `${base} — on ${member.team_name}`;
  return `${base} — on another team`;
}

interface TeamManageDialogProps {
  team: TeamWithDetails;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: "admin" | "manager";
}

export function TeamManageDialog({
  team,
  open,
  onOpenChange,
  mode = "admin",
}: TeamManageDialogProps) {
  const isManagerView = mode === "manager";
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [displayTeam, setDisplayTeam] = useState(team);
  const [name, setName] = useState(team.name);
  const [managerId, setManagerId] = useState(team.manager_id ?? NO_MANAGER);
  const [teamLeadId, setTeamLeadId] = useState(
    team.team_lead_id ?? NO_LEAD
  );
  const [addMemberId, setAddMemberId] = useState("");
  const [managers, setManagers] = useState<TeamPerson[]>([]);
  const [leadCandidates, setLeadCandidates] = useState<TeamPerson[]>([]);
  const [assignable, setAssignable] = useState<AssignableTeamMember[]>([]);
  const [siblingTeams, setSiblingTeams] = useState<
    { id: string; name: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentManagerInvalid =
    !isManagerView &&
    displayTeam.manager_id &&
    managers.length > 0 &&
    !managers.some(
      (m) => m.id === displayTeam.manager_id && m.role === "manager"
    );

  const availableManagers = useMemo(
    () =>
      managers.filter(
        (manager) => teamLeadId === NO_LEAD || manager.id !== teamLeadId
      ),
    [managers, teamLeadId]
  );

  const availableLeadCandidates = useMemo(
    () =>
      leadCandidates.filter(
        (lead) => managerId === NO_MANAGER || lead.id !== managerId
      ),
    [leadCandidates, managerId]
  );

  const managerOptions = [
    { value: NO_MANAGER, label: "Unassigned" },
    ...availableManagers.map((m) => ({
      value: m.id,
      label: `${m.full_name} (${roleLabel(m.role)})`,
    })),
  ];

  useEffect(() => {
    if (teamLeadId !== NO_LEAD && managerId === teamLeadId) {
      setManagerId(NO_MANAGER);
    }
  }, [teamLeadId, managerId]);

  useEffect(() => {
    if (managerId !== NO_MANAGER && teamLeadId === managerId) {
      setTeamLeadId(NO_LEAD);
    }
  }, [managerId, teamLeadId]);

  const allMembers = [
    ...(displayTeam.team_lead ? [displayTeam.team_lead] : []),
    ...displayTeam.members,
  ];

  const rosterCount =
    (displayTeam.manager_id ? 1 : 0) + allMembers.length;

  async function loadManageOptions(
    teamDetails: TeamWithDetails,
    showLoading = false
  ) {
    if (showLoading) setLoading(true);

    if (isManagerView) {
      const options = await fetchManagerTeamOptions(
        teamDetails.department_id,
        teamDetails.id
      );
      setLeadCandidates(options.leadCandidates);
      setAssignable(options.assignableMembers);
      setSiblingTeams(options.teams.map((t) => ({ id: t.id, name: t.name })));
      setAddMemberId(options.assignableMembers[0]?.id ?? "");
    } else {
      const options = await fetchTeamManageOptions(
        teamDetails.department_id,
        teamDetails.id,
        teamDetails.manager_id ?? ""
      );
      setManagers(options.managers);
      setLeadCandidates(options.leadCandidates);
      setAssignable(options.assignableMembers);
      setSiblingTeams(options.teams.map((t) => ({ id: t.id, name: t.name })));
      setAddMemberId(options.assignableMembers[0]?.id ?? "");
    }

    if (showLoading) setLoading(false);
  }

  async function refreshAfterMutation() {
    const updated = await fetchTeamWithDetails(team.id);
    if (updated) {
      setDisplayTeam(updated);
      setName(updated.name);
      setManagerId(updated.manager_id ?? NO_MANAGER);
      setTeamLeadId(updated.team_lead_id ?? NO_LEAD);
      await loadManageOptions(updated);
    }
    router.refresh();
  }

  useEffect(() => {
    setDisplayTeam(team);
  }, [team]);

  useEffect(() => {
    if (!open) return;
    setName(displayTeam.name);
    setManagerId(displayTeam.manager_id ?? NO_MANAGER);
    setTeamLeadId(displayTeam.team_lead_id ?? NO_LEAD);
    setError(null);

    let cancelled = false;
    setLoading(true);

    void loadManageOptions(displayTeam, true).then(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [open, displayTeam.id, isManagerView]);

  function saveDetails() {
    setError(null);

    const resolvedManagerId = managerId === NO_MANAGER ? null : managerId;
    const resolvedTeamLeadId = teamLeadId === NO_LEAD ? null : teamLeadId;
    if (
      resolvedManagerId &&
      resolvedTeamLeadId &&
      resolvedManagerId === resolvedTeamLeadId
    ) {
      setError(MANAGER_LEAD_EXCLUSIVE_MESSAGE);
      toast.error("Could not update team", MANAGER_LEAD_EXCLUSIVE_MESSAGE);
      return;
    }

    startTransition(async () => {
      const result = await updateTeam(
        isManagerView
          ? {
              teamId: team.id,
              teamLeadId: resolvedTeamLeadId,
            }
          : {
              teamId: team.id,
              name,
              managerId: resolvedManagerId,
              teamLeadId: resolvedTeamLeadId,
            }
      );

      if (result.error) {
        setError(result.error);
        toast.error("Could not update team", result.error);
        return;
      }

      toast.success("Team updated");
      await refreshAfterMutation();
    });
  }

  function handleAddMember() {
    if (!addMemberId) return;
    startTransition(async () => {
      const result = await assignTeamMember({
        userId: addMemberId,
        teamId: team.id,
      });
      if (result.error) {
        toast.error("Could not add member", result.error);
        return;
      }
      toast.success("Member added to team");
      await refreshAfterMutation();
    });
  }

  function handleMoveMember(userId: string, moveToTeamId: string) {
    startTransition(async () => {
      const result = await removeTeamMember({
        userId,
        moveToTeamId,
      });
      if (result.error) {
        toast.error("Could not move member", result.error);
        return;
      }
      toast.success("Member moved");
      await refreshAfterMutation();
    });
  }

  function handleUnassignMember(userId: string) {
    startTransition(async () => {
      const result = await unassignTeamMember(userId);
      if (result.error) {
        toast.error("Could not remove member", result.error);
        return;
      }
      toast.success("Member removed from team");
      await refreshAfterMutation();
    });
  }

  function handleDelete() {
    if (
      !confirm(
        `Delete "${displayTeam.name}"? All members will be unassigned from this team. This cannot be undone.`
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteTeam(team.id);
      if (result.error) {
        toast.error("Could not delete team", result.error);
        return;
      }
      toast.success("Team deleted");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[min(90vh,52rem)] overflow-y-auto p-0 sm:w-[min(calc(100vw-2rem),72rem)]">
        <div className="border-b border-border px-6 py-5">
          <DialogHeader>
            <DialogTitle className="text-lg">{displayTeam.name}</DialogTitle>
            <DialogDescription>
              {departmentLabel(displayTeam.department_id)}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-6 p-6">
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-5 w-5 animate-spin text-muted" />
            </div>
          ) : (
            <>
              <section>
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {isManagerView ? "Team lead" : "Details"}
                </h3>
                {!isManagerView && (
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Team name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={isPending}
                    />
                    <Select
                      label="Manager"
                      value={managerId}
                      options={managerOptions}
                      onChange={setManagerId}
                      disabled={isPending}
                    />
                    {currentManagerInvalid && (
                      <p className="sm:col-span-2 text-xs text-warning">
                        This team&apos;s current manager is not a valid department
                        manager. Choose an active manager (e.g. from this
                        department) and save.
                      </p>
                    )}
                  </div>
                )}
                <div className={cn("grid gap-4 sm:grid-cols-2", !isManagerView && "mt-3")}>
                  <Select
                    label="Team lead"
                    value={teamLeadId}
                    options={[
                      { value: NO_LEAD, label: "None" },
                      ...availableLeadCandidates.map((p) => ({
                        value: p.id,
                        label: `${p.full_name} (${roleLabel(p.role)})`,
                      })),
                    ]}
                    onChange={setTeamLeadId}
                    disabled={isPending}
                  />
                  {isManagerView && (
                    <p className="flex items-end pb-1 text-xs text-muted">
                      Promote an employee to team lead, or set None to
                      downgrade the current lead.
                    </p>
                  )}
                </div>
              </section>

              <section className="border-t border-border-subtle pt-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Roster
                  </h3>
                  <span className="text-xs text-muted">
                    {rosterCount} people
                  </span>
                </div>

                <div className="mt-3 overflow-x-auto rounded-lg border border-border">
                  <table className="data-table w-full text-left text-sm">
                    <thead>
                      <tr className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        <th className="px-4 py-2.5">Name</th>
                        <th className="hidden px-4 py-2.5 sm:table-cell">
                          Email
                        </th>
                        <th className="px-4 py-2.5">Role</th>
                        <th className="px-4 py-2.5 w-36" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {displayTeam.manager_id && (
                        <tr>
                          <td className="px-4 py-3 font-medium">
                            {displayTeam.manager.full_name}
                          </td>
                          <td className="hidden px-4 py-3 text-muted sm:table-cell">
                            {displayTeam.manager.email}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="acknowledged">Manager</Badge>
                          </td>
                          <td className="px-4 py-3" />
                        </tr>
                      )}
                      {allMembers.map((member) => (
                        <tr key={member.id}>
                          <td className="px-4 py-3 font-medium">
                            {member.full_name}
                          </td>
                          <td className="hidden px-4 py-3 text-muted sm:table-cell">
                            {member.email}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="default">
                              {roleLabel(member.role)}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {member.role !== "team_lead" &&
                                siblingTeams.length > 0 && (
                                  <Select
                                    placeholder="Move…"
                                    value={siblingTeams[0]?.id ?? ""}
                                    options={siblingTeams.map((t) => ({
                                      value: t.id,
                                      label: t.name,
                                    }))}
                                    onChange={(moveToId) => {
                                      handleMoveMember(member.id, moveToId);
                                    }}
                                    disabled={isPending}
                                    className="min-w-[7rem]"
                                  />
                                )}
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-error hover:bg-error-muted"
                                onClick={() => handleUnassignMember(member.id)}
                                disabled={isPending}
                              >
                                Remove
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {allMembers.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-4 py-6 text-center text-sm text-muted"
                          >
                            No employees or interns on this team yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {assignable.length > 0 && (
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                    <Select
                      label="Add member"
                      value={addMemberId}
                      options={assignable.map((p) => ({
                        value: p.id,
                        label: assignableMemberLabel(p),
                      }))}
                      onChange={setAddMemberId}
                      disabled={isPending}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="gap-1.5"
                      onClick={handleAddMember}
                      disabled={isPending || !addMemberId}
                    >
                      <UserPlus className="h-4 w-4" />
                      Add
                    </Button>
                  </div>
                )}
              </section>

              {error && (
                <p className="rounded-lg border border-error/20 bg-error-muted/40 px-3 py-2 text-sm text-error">
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
                {!isManagerView ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-error hover:bg-error-muted"
                    onClick={handleDelete}
                    disabled={isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete team
                  </Button>
                ) : (
                  <span />
                )}
                <Button
                  type="button"
                  size="sm"
                  onClick={saveDetails}
                  disabled={isPending}
                  className="sm:min-w-32"
                >
                  {isPending ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
