import { PageShell } from "@/components/layout/page-shell";
import { PersonalHistoryTable } from "@/components/employee/personal-history-table";
import { PersonalSelfServiceSection } from "@/components/staff/personal-self-service-section";
import {
  getLeaveBalance,
  getMyLateArrivals,
  getMyLeaveRequests,
} from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";
import { departmentLabel } from "@/lib/utils/format";

export default async function EmployeeDashboardPage() {
  const profile = await requireRole("employee", "intern");

  const [balance, leaveRequests, lateArrivals] = await Promise.all([
    getLeaveBalance(profile.id),
    getMyLeaveRequests(profile.id),
    getMyLateArrivals(profile.id),
  ]);

  const department = departmentLabel(profile.department_id);

  return (
    <PageShell
      title="Dashboard"
      description={`Submit leave and log late arrivals for ${department}.`}
    >
      <PersonalSelfServiceSection balance={balance} />

      <PersonalHistoryTable
        leaveRequests={leaveRequests}
        lateArrivals={lateArrivals}
        limit={8}
        showViewAll
      />
    </PageShell>
  );
}
