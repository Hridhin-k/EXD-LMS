import { PageShell } from "@/components/layout/page-shell";
import { LateLogEntryDialog } from "@/components/employee/late-log-entry-dialog";
import { PersonalAttendanceView } from "@/components/staff/personal-attendance-view";
import { getMyLateArrivals } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function EmployeeLatePage() {
  const profile = await requireRole("employee", "intern");
  const arrivals = await getMyLateArrivals(profile.id);

  return (
    <PageShell
      title="My attendance"
      description="Log late arrivals and review your punctuality trends."
      variant="workspace"
      actions={<LateLogEntryDialog />}
    >
      <PersonalAttendanceView arrivals={arrivals} />
    </PageShell>
  );
}
