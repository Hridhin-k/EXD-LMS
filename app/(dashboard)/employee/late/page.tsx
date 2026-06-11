import { Header } from "@/components/layout/header";
import { LateArrivalTrendChart } from "@/components/employee/late-arrival-trend-chart";
import { LateLogEntryDialog } from "@/components/employee/late-log-entry-dialog";
import { LateLogsActivity } from "@/components/employee/late-logs-activity";
import { LateLogsMetrics } from "@/components/employee/late-logs-metrics";
import { getMyLateArrivals } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function EmployeeLatePage() {
  const profile = await requireRole("employee", "intern");
  const arrivals = await getMyLateArrivals(profile.id);

  return (
    <>
      <Header title="Late Logs" />
      <div className="mx-auto max-w-6xl space-y-8 p-6 lg:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Late Arrival Logs
            </h1>
            <p className="mt-1 text-sm text-muted">
              Monitor and manage your attendance punctuality and trends.
            </p>
          </div>
          <LateLogEntryDialog />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <LateLogsMetrics arrivals={arrivals} />
          </div>
          <div className="lg:col-span-8">
            <LateArrivalTrendChart arrivals={arrivals} />
          </div>
          <div className="lg:col-span-12">
            <LateLogsActivity arrivals={arrivals} />
          </div>
        </div>
      </div>
    </>
  );
}
