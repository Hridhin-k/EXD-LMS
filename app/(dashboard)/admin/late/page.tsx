import { Header } from "@/components/layout/header";
import { LateMonitoring } from "@/components/manager/late-monitoring";
import { getLateArrivalsWithEmployees } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminLatePage() {
  await requireRole("admin");
  const arrivals = await getLateArrivalsWithEmployees();

  return (
    <>
      <Header
        title="Late Monitoring"
        description="Organization-wide late arrival tracking"
      />
      <div className="p-8">
        <LateMonitoring arrivals={arrivals} />
      </div>
    </>
  );
}
