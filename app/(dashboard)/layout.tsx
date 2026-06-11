import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getProfile } from "@/lib/auth/get-profile";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();

  if (!profile) {
    redirect("/login");
  }

  if (profile.status !== "active") {
    redirect("/login?error=account_inactive");
  }

  return <AppShell profile={profile}>{children}</AppShell>;
}
