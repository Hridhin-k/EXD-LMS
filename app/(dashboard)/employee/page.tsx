import { Header } from "@/components/layout/header";
import { EmployeePageHero } from "@/components/employee/page-hero";
import { PersonalHistoryTable } from "@/components/employee/personal-history-table";
import { LeaveBalanceCards } from "@/components/leaves/leave-balance-cards";
import { LeaveRequestForm } from "@/components/leaves/leave-request-form";
import { LateArrivalForm } from "@/components/late/late-arrival-form";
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

  const firstName = profile.full_name.split(" ")[0];

  return (
    <>
      <Header title="Dashboard" />
      <div className="space-y-8 p-6 lg:p-8">
        <EmployeePageHero
          firstName={firstName}
          department={departmentLabel(profile.department_id)}
        />

        {balance && <LeaveBalanceCards balance={balance} />}

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LeaveRequestForm variant="panel" balance={balance} />
          </div>
          <div className="lg:col-span-4">
            <LateArrivalForm variant="panel" />
          </div>
        </section>

        <PersonalHistoryTable
          leaveRequests={leaveRequests}
          lateArrivals={lateArrivals}
          limit={8}
          showViewAll
        />
      </div>
    </>
  );
}
