import { Header } from "@/components/layout/header";
import { LateMonitoring } from "@/components/manager/late-monitoring";
import { getLateArrivalsWithEmployees } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function ManagerLatePage() {
  await requireRole("manager");
  const arrivals = await getLateArrivalsWithEmployees();

  return (
    <>
      <Header
        title="Late Monitoring"
        description="Track late arrival trends across your department"
      />
      <div className="p-8">
        <LateMonitoring arrivals={arrivals} />
      </div>
    </>
  );
}
