import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { AnalyticsDashboard } from "@/components/admin/analytics-dashboard";
import { getAnalytics } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminDashboardPage() {
  await requireRole("admin");
  const analytics = await getAnalytics();

  return (
    <>
      <Header
        title="System Overview"
        description="Organization-wide leave, attendance, and department performance"
      />
      <div className="space-y-6 p-8">
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/invites">Manage Invitations</Link>
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/users">Manage Users</Link>
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/analytics">Full Analytics</Link>
          </Button>
        </div>
        <AnalyticsDashboard analytics={analytics} />
      </div>
    </>
  );
}
