import { Header } from "@/components/layout/header";
import { TeamRoster } from "@/components/team-lead/team-roster";
import { getTeamById, getTeamRoster } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import { EmptyState } from "@/components/ui/empty-state";

export default async function TeamLeadTeamPage() {
  const profile = await requireRole("team_lead");

  if (!profile.team_id) {
    return (
      <>
        <Header
          title="Team Members"
          description="Employees and interns on your team"
        />
        <div className="p-8">
          <EmptyState
            title="No team assigned"
            description="Contact your manager or admin to be assigned to a team."
          />
        </div>
      </>
    );
  }

  const [team, members] = await Promise.all([
    getTeamById(profile.team_id),
    getTeamRoster(profile.team_id),
  ]);

  if (!team) {
    return (
      <>
        <Header title="Team Members" />
        <div className="p-8">
          <EmptyState
            title="Team not found"
            description="Your assigned team could not be loaded."
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Team Members"
        description="Employees and interns on your team"
      />
      <div className="p-8">
        <TeamRoster team={team} members={members} />
      </div>
    </>
  );
}
