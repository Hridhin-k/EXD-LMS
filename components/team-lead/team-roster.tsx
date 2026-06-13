import type { Team, TeamPerson } from "@/lib/types/database";
import { roleLabel } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

interface TeamRosterProps {
  team: Team;
  members: TeamPerson[];
}

export function TeamRoster({ team, members }: TeamRosterProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="rounded-xl border border-border bg-surface-elevated p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-foreground">{team.name}</h2>
        <p className="mt-1 text-sm text-muted">
          {members.length} direct report{members.length !== 1 ? "s" : ""}
        </p>
      </div>

      {members.length === 0 ? (
        <EmptyState
          title="No team members yet"
          description="Employees and interns assigned to your team will appear here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <Card key={member.id}>
              <CardBody className="space-y-3">
                <div>
                  <p className="font-semibold text-foreground">
                    {member.full_name}
                  </p>
                  <p className="text-sm text-muted">{member.email}</p>
                </div>
                <Badge variant="default">{roleLabel(member.role)}</Badge>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
