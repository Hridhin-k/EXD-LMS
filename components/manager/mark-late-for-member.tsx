"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { markLateForMember } from "@/lib/actions/late-arrivals";
import { OFFICE_START_TIME } from "@/lib/constants";
import type { TeamPerson } from "@/lib/types/database";
import { roleLabel } from "@/lib/utils/format";
import { toast } from "@/lib/utils/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TimePicker } from "@/components/ui/time-picker";

interface MarkLateForMemberProps {
  members: TeamPerson[];
  title?: string;
  description?: string;
}

export function MarkLateForMember({
  members,
  title = "Mark late for team member",
  description = "Log a late arrival on behalf of someone in your team",
}: MarkLateForMemberProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [employeeId, setEmployeeId] = useState(members[0]?.id ?? "");
  const [arrivalTime, setArrivalTime] = useState("09:30");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const memberOptions = useMemo(
    () =>
      members.map((member) => ({
        value: member.id,
        label: `${member.full_name} (${roleLabel(member.role)})`,
      })),
    [members]
  );

  if (members.length === 0) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!employeeId) {
      setError("Select a team member.");
      return;
    }

    startTransition(async () => {
      const result = await markLateForMember({
        employeeId,
        date: new Date(),
        arrivalTime,
        reason,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      toast.success("Late arrival recorded for team member");
      setReason("");
      router.refresh();
    });
  }

  return (
    <section className="rounded-lg border border-warning/15 bg-warning-muted/15 px-4 py-3">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <UserPlus className="h-4 w-4 shrink-0 text-warning" aria-hidden />
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <span className="hidden text-muted sm:inline">·</span>
          <p className="text-xs text-muted sm:inline">{description}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_auto_minmax(0,1.6fr)_auto] lg:items-end">
          <Select
            label="Team member"
            placeholder="Select a team member"
            value={employeeId}
            options={memberOptions}
            onChange={setEmployeeId}
            disabled={isPending}
          />

          <TimePicker
            label="Arrival time"
            variant="compact"
            value={arrivalTime}
            onChange={setArrivalTime}
            minTime={OFFICE_START_TIME}
            stepMinutes={5}
            className="sm:min-w-[9.5rem]"
          />

          <Input
            label="Reason"
            placeholder="Why were they late?"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={isPending}
            required
          />

          <Button
            type="submit"
            size="sm"
            disabled={isPending}
            className="h-9 w-full shrink-0 lg:w-auto"
          >
            <UserPlus className="h-4 w-4" />
            {isPending ? "Saving…" : "Mark late"}
          </Button>
        </div>

        {error && (
          <p className="rounded-md border border-error/20 bg-error-muted/30 px-3 py-2 text-xs text-error">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
