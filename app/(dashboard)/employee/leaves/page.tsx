import { Header } from "@/components/layout/header";
import { LeaveRequestForm } from "@/components/leaves/leave-request-form";
import { LeaveRequestList } from "@/components/leaves/leave-request-list";
import { getMyLeaveRequests } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function EmployeeLeavesPage() {
  const profile = await requireRole("employee", "intern");
  const requests = await getMyLeaveRequests(profile.id);

  return (
    <>
      <Header
        title="Leave Requests"
        description="Apply for leave and track your requests"
      />
      <div className="space-y-8 p-8">
        <LeaveRequestForm />
        <LeaveRequestList requests={requests} />
      </div>
    </>
  );
}
