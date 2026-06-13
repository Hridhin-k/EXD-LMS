import { PageShell } from "@/components/layout/page-shell";
import { MarkLateForMember } from "@/components/manager/mark-late-for-member";
import { LateMonitoring } from "@/components/manager/late-monitoring";
import {
  getLateArrivalsWithEmployees,
  getMarkLateEligibleMembers,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminLatePage() {
  const profile = await requireRole("admin");
  const [arrivals, manageableMembers] = await Promise.all([
    getLateArrivalsWithEmployees(),
    getMarkLateEligibleMembers(profile),
  ]);

  return (
    <PageShell
      title="Late Monitoring"
      description="Review late arrival logs across all departments."
    >
      <MarkLateForMember
        members={manageableMembers}
        title="Mark late for staff member"
        description="Log a late arrival on behalf of anyone in the organization"
      />
      <LateMonitoring arrivals={arrivals} scope="organization" />
    </PageShell>
  );
}
