import { Header } from "@/components/layout/header";
import { LateArrivalForm } from "@/components/late/late-arrival-form";
import { LateArrivalList } from "@/components/late/late-arrival-list";
import { getMyLateArrivals } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function EmployeeLatePage() {
  const profile = await requireRole("employee", "intern");
  const arrivals = await getMyLateArrivals(profile.id);

  return (
    <>
      <Header
        title="Late Arrivals"
        description="Report and review your late arrival history"
      />
      <div className="space-y-8 p-8">
        <LateArrivalForm />
        <LateArrivalList arrivals={arrivals} />
      </div>
    </>
  );
}
