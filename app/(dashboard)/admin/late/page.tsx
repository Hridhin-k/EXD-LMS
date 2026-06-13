import { Header } from "@/components/layout/header";
import { PageContent } from "@/components/layout/page-content";
import { PageHero } from "@/components/control-center/page-hero";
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
    <>
      <Header
        title="Late Monitoring"
        description="Review late arrival logs across all departments"
      />
      <PageContent>
        <PageHero
          title="Late arrival oversight"
          description="See who logged late arrivals, how often it happens, and which entries still need your acknowledgment."
          scopeLabel="Organization-wide"
        />
        <MarkLateForMember
          members={manageableMembers}
          title="Mark late for staff member"
          description="Log a late arrival on behalf of anyone in the organization"
        />
        <LateMonitoring arrivals={arrivals} scope="organization" />
      </PageContent>
    </>
  );
}
