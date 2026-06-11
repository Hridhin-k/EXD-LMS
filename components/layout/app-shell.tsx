import type { Profile } from "@/lib/types/database";
import { DashboardShell } from "./dashboard-shell";

interface AppShellProps {
  profile: Profile;
  children: React.ReactNode;
}

export function AppShell({ profile, children }: AppShellProps) {
  return (
    <DashboardShell profile={profile}>{children}</DashboardShell>
  );
}
