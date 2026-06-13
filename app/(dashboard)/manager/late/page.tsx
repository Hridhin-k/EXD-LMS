import { Header } from "@/components/layout/header";
import { LateMonitoring } from "@/components/manager/late-monitoring";
import { MarkLateForMember } from "@/components/manager/mark-late-for-member";
import {
  filterLateArrivalsByMemberIds,
  getLateArrivalsWithEmployees,
  getManagedMemberIds,
  getMarkLateEligibleMembers,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function ManagerLatePage() {
  const profile = await requireRole("manager");
  const memberIds = await getManagedMemberIds(profile.id);
  const [allArrivals, manageableMembers] = await Promise.all([
    getLateArrivalsWithEmployees(),
    getMarkLateEligibleMembers(profile),
  ]);
  const arrivals = filterLateArrivalsByMemberIds(allArrivals, memberIds);

  return (
    <>
      <Header
        title="Late Monitoring"
        description="Track late arrival trends across your teams"
      />
      <div className="space-y-8 p-8">
        <MarkLateForMember members={manageableMembers} />
        <LateMonitoring arrivals={arrivals} scope="team" />
      </div>
    </>
  );
}
