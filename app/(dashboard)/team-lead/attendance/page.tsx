import { Header } from "@/components/layout/header";
import { PersonalAttendanceView } from "@/components/staff/personal-attendance-view";
import { getMyLateArrivals } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function TeamLeadAttendancePage() {
  const profile = await requireRole("team_lead");
  const arrivals = await getMyLateArrivals(profile.id);

  return (
    <>
      <Header title="Late Arrivals" />
      <div className="p-6 lg:p-8">
        <PersonalAttendanceView arrivals={arrivals} />
      </div>
    </>
  );
}
