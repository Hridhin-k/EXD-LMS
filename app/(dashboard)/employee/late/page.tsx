import { Header } from "@/components/layout/header";
import { PersonalAttendanceView } from "@/components/staff/personal-attendance-view";
import { getMyLateArrivals } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function EmployeeLatePage() {
  const profile = await requireRole("employee", "intern");
  const arrivals = await getMyLateArrivals(profile.id);

  return (
    <>
      <Header title="Late Logs" />
      <div className="p-6 lg:p-8">
        <PersonalAttendanceView arrivals={arrivals} />
      </div>
    </>
  );
}
