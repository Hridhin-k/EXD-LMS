import { Header } from "@/components/layout/header";
import { AnalyticsDashboard } from "@/components/admin/analytics-dashboard";
import { getAnalytics } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminAnalyticsPage() {
  await requireRole("admin");
  const analytics = await getAnalytics();

  return (
    <>
      <Header
        title="Analytics"
        description="Cross-department leave and attendance insights"
      />
      <div className="p-8">
        <AnalyticsDashboard analytics={analytics} />
      </div>
    </>
  );
}
