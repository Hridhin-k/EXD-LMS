"use client";

import type { Profile } from "@/lib/types/database";
import { departmentLabel, roleLabel } from "@/lib/utils/format";
import { AuthProvider } from "@/contexts/auth-context";
import { ThemePreferenceSync } from "@/components/theme/theme-preference-sync";
import { FloatingFeedbackButton } from "./floating-feedback-button";
import { ShellProvider } from "./shell-context";
import { Sidebar } from "./sidebar";

interface DashboardShellProps {
  profile: Profile;
  children: React.ReactNode;
}

export function DashboardShell({ profile, children }: DashboardShellProps) {
  const department =
    profile.role === "admin"
      ? "Organization-wide"
      : departmentLabel(profile.department_id);

  return (
    <AuthProvider profile={profile}>
      <ThemePreferenceSync preferredTheme={profile.preferred_theme} />
      <ShellProvider>
        <div className="flex min-h-screen bg-surface">
          <Sidebar
            role={profile.role}
            fullName={profile.full_name}
            avatarUrl={profile.avatar_url}
            roleLabel={roleLabel(profile.role)}
            departmentLabel={department}
          />
          <div className="cinematic-canvas flex min-w-0 flex-1 flex-col">
            <div className="animate-page-enter flex-1">{children}</div>
          </div>
          <FloatingFeedbackButton />
        </div>
      </ShellProvider>
    </AuthProvider>
  );
}
