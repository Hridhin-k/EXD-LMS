"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, X } from "lucide-react";
import { createTeam } from "@/lib/actions/teams";
import { fetchTeamFormOptions } from "@/lib/actions/team-options";
import { DEPARTMENTS, MANAGER_LEAD_EXCLUSIVE_MESSAGE } from "@/lib/constants";
import type { AssignableTeamMember, Department } from "@/lib/types/database";
import type { TeamPerson } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { roleLabel } from "@/lib/utils/format";
import { toast } from "@/lib/utils/toast";

const NO_MANAGER = "__none__";
const NO_LEAD = "__none__";

function assignableMemberLabel(member: AssignableTeamMember) {
  const base = `${member.full_name} (${roleLabel(member.role)})`;
  if (!member.team_id) return `${base} — unassigned`;
  if (member.team_name) return `${base} — on ${member.team_name}`;
  return `${base} — on another team`;
}

interface CreateTeamFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function CreateTeamForm({ onSuccess, onCancel }: CreateTeamFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [department, setDepartment] = useState<Department>("explaineddigital");
  const [name, setName] = useState("");
  const [managerId, setManagerId] = useState(NO_MANAGER);
  const [teamLeadId, setTeamLeadId] = useState(NO_LEAD);
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [pendingMemberId, setPendingMemberId] = useState("");
  const [managers, setManagers] = useState<TeamPerson[]>([]);
  const [leadCandidates, setLeadCandidates] = useState<TeamPerson[]>([]);
  const [assignableMembers, setAssignableMembers] = useState<
    AssignableTeamMember[]
  >([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingOptions(true);
    setMemberIds([]);
    setPendingMemberId("");
    setTeamLeadId(NO_LEAD);
    setManagerId(NO_MANAGER);

    fetchTeamFormOptions(department).then((options) => {
      if (cancelled) return;
      if (options.error) {
        setError(options.error);
        setManagers([]);
        setLeadCandidates([]);
        setAssignableMembers([]);
        setPendingMemberId("");
        setLoadingOptions(false);
        return;
      }
      setManagers(options.managers);
      setLeadCandidates(options.leadCandidates);
      setAssignableMembers(options.assignableMembers);
      setPendingMemberId(options.assignableMembers[0]?.id ?? "");
      setLoadingOptions(false);
    });

    return () => {
      cancelled = true;
    };
  }, [department]);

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

  const selectedMembers = useMemo(
    () =>
      memberIds
        .map((id) => assignableMembers.find((m) => m.id === id))
        .filter(Boolean) as AssignableTeamMember[],
    [memberIds, assignableMembers]
  );

  const availableToAdd = useMemo(
    () =>
      assignableMembers.filter(
        (member) =>
          !memberIds.includes(member.id) &&
          (teamLeadId === NO_LEAD || member.id !== teamLeadId)
      ),
    [assignableMembers, memberIds, teamLeadId]
  );

  useEffect(() => {
    if (!pendingMemberId) return;
    if (!availableToAdd.some((member) => member.id === pendingMemberId)) {
      setPendingMemberId(availableToAdd[0]?.id ?? "");
    }
  }, [availableToAdd, pendingMemberId]);

  function addMember() {
    if (!pendingMemberId || memberIds.includes(pendingMemberId)) return;
    setMemberIds((current) => [...current, pendingMemberId]);
    const next = availableToAdd.find((m) => m.id !== pendingMemberId);
    setPendingMemberId(next?.id ?? "");
  }

  function removeMember(id: string) {
    setMemberIds((current) => current.filter((memberId) => memberId !== id));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Team name is required.");
      return;
    }

    const resolvedManagerId = managerId === NO_MANAGER ? null : managerId;
    const resolvedTeamLeadId = teamLeadId === NO_LEAD ? null : teamLeadId;
    if (resolvedManagerId && resolvedTeamLeadId && resolvedManagerId === resolvedTeamLeadId) {
      setError(MANAGER_LEAD_EXCLUSIVE_MESSAGE);
      return;
    }

    startTransition(async () => {
      const result = await createTeam({
        name,
        departmentId: department,
        managerId: resolvedManagerId,
        teamLeadId: resolvedTeamLeadId,
        memberIds,
      });

      if (result.error) {
        setError(result.error);
        toast.error("Could not create team", result.error);
        return;
      }

      toast.success("Team created");
      setName("");
      setManagerId(NO_MANAGER);
      setTeamLeadId(NO_LEAD);
      setMemberIds([]);
      onSuccess?.();
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Department"
          value={department}
          options={DEPARTMENTS}
          onChange={setDepartment}
          disabled={isPending}
        />
        <Input
          label="Team name"
          placeholder="e.g. Frontend, Brand Studio"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={isPending}
        />
      </div>

      <section className="space-y-4 rounded-xl border border-border bg-surface-muted/40 p-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Leadership</h3>
          <p className="mt-1 text-xs text-muted">
            Optional now — you can assign or change these later in team
            settings.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Manager"
            value={managerId}
            options={[
              { value: NO_MANAGER, label: "Assign later" },
              ...availableManagers.map((m) => ({
                value: m.id,
                label: `${m.full_name} (${roleLabel(m.role)})`,
              })),
            ]}
            onChange={setManagerId}
            disabled={isPending || loadingOptions}
          />
          <Select
            label="Team lead"
            value={teamLeadId}
            options={[
              { value: NO_LEAD, label: "Assign later" },
              ...availableLeadCandidates.map((p) => ({
                value: p.id,
                label: `${p.full_name} (${roleLabel(p.role)})`,
              })),
            ]}
            onChange={setTeamLeadId}
            disabled={isPending || loadingOptions}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-border bg-surface-muted/40 p-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Initial members
          </h3>
          <p className="mt-1 text-xs text-muted">
            Add anyone in this department, including people already on other
            teams. The team lead is set separately above. Optional — add more
            anytime from team settings.
          </p>
          {!loadingOptions && assignableMembers.length > 0 && (
            <p className="mt-2 text-xs font-medium text-foreground">
              {availableToAdd.length} of {assignableMembers.length} people
              available to add
            </p>
          )}
        </div>

        {selectedMembers.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {selectedMembers.map((member) => (
              <li
                key={member.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-medium text-foreground"
              >
                {member.full_name}
                <button
                  type="button"
                  onClick={() => removeMember(member.id)}
                  className="rounded-full p-0.5 text-muted hover:bg-surface-muted hover:text-foreground"
                  aria-label={`Remove ${member.full_name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {availableToAdd.length > 0 ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Select
              label="Add member"
              value={pendingMemberId}
              options={availableToAdd.map((p) => ({
                value: p.id,
                label: assignableMemberLabel(p),
              }))}
              onChange={setPendingMemberId}
              disabled={isPending || loadingOptions}
              className="flex-1"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-1.5"
              onClick={addMember}
              disabled={isPending || !pendingMemberId}
            >
              <UserPlus className="h-4 w-4" />
              Add
            </Button>
          </div>
        ) : (
          <p className="text-xs text-muted">
            No assignable members in this department right now.
          </p>
        )}
      </section>

      {error && (
        <p className="rounded-lg border border-error/20 bg-error-muted/40 px-3 py-2 text-sm text-error">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={isPending || loadingOptions}>
          {isPending ? "Creating…" : "Create team"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
