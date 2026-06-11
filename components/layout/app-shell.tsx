import type { Profile } from "@/lib/types/database";
import { wingLabel } from "@/lib/utils/format";
import { Sidebar } from "./sidebar";
import { AuthProvider } from "@/contexts/auth-context";

interface AppShellProps {
  profile: Profile;
  children: React.ReactNode;
}

export function AppShell({ profile, children }: AppShellProps) {
  const department =
    profile.role === "admin" ? "Organization-wide" : wingLabel(profile.wing);

  return (
    <AuthProvider profile={profile}>
      <div className="flex min-h-screen bg-stone-50">
        <Sidebar
          role={profile.role}
          fullName={profile.full_name}
          departmentLabel={department}
        />
        <main className="flex flex-1 flex-col overflow-auto">{children}</main>
      </div>
    </AuthProvider>
  );
}
