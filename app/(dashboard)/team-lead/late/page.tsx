import { PageShell } from "@/components/layout/page-shell";
import { LateMonitoring } from "@/components/manager/late-monitoring";
import { MarkLateForMember } from "@/components/manager/mark-late-for-member";
import {
  filterLateArrivalsByMemberIds,
  getLateArrivalsWithEmployees,
  getMarkLateEligibleMembers,
  getTeamMemberIds,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function TeamLeadLatePage() {
  const profile = await requireRole("team_lead");
  const memberIds = profile.team_id
    ? await getTeamMemberIds(profile.team_id)
    : [];
  const [allArrivals, manageableMembers] = await Promise.all([
    getLateArrivalsWithEmployees(),
    getMarkLateEligibleMembers(profile),
  ]);
  const arrivals = filterLateArrivalsByMemberIds(allArrivals, memberIds);

  return (
    <PageShell
      title="Late Monitoring"
      description="Track late arrival trends across your team."
    >
      <MarkLateForMember members={manageableMembers} />
      <LateMonitoring arrivals={arrivals} scope="team" />
    </PageShell>
  );
}
