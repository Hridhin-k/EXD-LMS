import { PageShell } from "@/components/layout/page-shell";
import { TeamRoster } from "@/components/team-lead/team-roster";
import { getTeamById, getTeamRoster } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import { EmptyState } from "@/components/ui/empty-state";

export default async function TeamLeadTeamPage() {
  const profile = await requireRole("team_lead");

  if (!profile.team_id) {
    return (
      <PageShell
        title="Team Members"
        description="Employees and interns on your team."
      >
        <EmptyState
          title="No team assigned"
          description="Contact your manager or admin to be assigned to a team."
        />
      </PageShell>
    );
  }

  const [team, members] = await Promise.all([
    getTeamById(profile.team_id),
    getTeamRoster(profile.team_id),
  ]);

  if (!team) {
    return (
      <PageShell title="Team Members">
        <EmptyState
          title="Team not found"
          description="Your assigned team could not be loaded."
        />
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Team Members"
      description="Employees and interns on your team."
    >
      <TeamRoster team={team} members={members} />
    </PageShell>
  );
}
