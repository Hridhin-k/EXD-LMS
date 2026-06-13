import { LateArrivalTrendChart } from "@/components/employee/late-arrival-trend-chart";
import { LateLogsActivity } from "@/components/employee/late-logs-activity";
import { LateLogsMetrics } from "@/components/employee/late-logs-metrics";
import type { LateArrival } from "@/lib/types/database";

interface PersonalAttendanceViewProps {
  arrivals: LateArrival[];
}

export function PersonalAttendanceView({ arrivals }: PersonalAttendanceViewProps) {
  return (
    <div className="space-y-6">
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
  );
}
