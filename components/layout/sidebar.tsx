"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  CalendarDays,
  ClipboardCheck,
  Clock,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Network,
  User,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/lib/types/database";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils/cn";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useShell } from "./shell-context";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

function isActiveNavItem(pathname: string, itemHref: string) {
  if (pathname === itemHref) return true;
  const isDashboardRoot = !itemHref.slice(1).includes("/");
  return !isDashboardRoot && pathname.startsWith(`${itemHref}/`);
}

const EMPLOYEE_NAV: NavItem[] = [
  { href: "/employee", label: "Dashboard", icon: LayoutDashboard },
  { href: "/employee/leaves", label: "Leave Requests", icon: CalendarDays },
  { href: "/employee/late", label: "Late Arrivals", icon: Clock },
  { href: "/employee/profile", label: "Account", icon: User },
];

const MANAGER_NAV: NavItem[] = [
  { href: "/manager", label: "Dashboard", icon: LayoutDashboard },
  { href: "/manager/leaves", label: "Leave Requests", icon: CalendarDays },
  { href: "/manager/attendance", label: "Late Arrivals", icon: Clock },
  { href: "/manager/approvals", label: "Approvals", icon: ClipboardCheck },
  { href: "/manager/teams", label: "Teams", icon: Network },
  { href: "/manager/late", label: "Late Monitoring", icon: Activity },
  { href: "/manager/profile", label: "Account", icon: User },
];

const TEAM_LEAD_NAV: NavItem[] = [
  { href: "/team-lead", label: "Dashboard", icon: LayoutDashboard },
  { href: "/team-lead/leaves", label: "Leave Requests", icon: CalendarDays },
  { href: "/team-lead/attendance", label: "Late Arrivals", icon: Clock },
  { href: "/team-lead/team", label: "Team Members", icon: Users },
  { href: "/team-lead/approvals", label: "Approvals", icon: ClipboardCheck },
  { href: "/team-lead/late", label: "Late Monitoring", icon: Activity },
  { href: "/team-lead/profile", label: "Account", icon: User },
];

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  employee: EMPLOYEE_NAV,
  intern: EMPLOYEE_NAV,
  manager: MANAGER_NAV,
  team_lead: TEAM_LEAD_NAV,
  admin: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/approvals", label: "Approvals", icon: ClipboardCheck },
    { href: "/admin/late", label: "Late Monitoring", icon: Activity },
    { href: "/admin/invites", label: "Invitations", icon: Mail },
    { href: "/admin/users", label: "Members", icon: Users },
    { href: "/admin/teams", label: "Teams", icon: Network },
    { href: "/admin/profile", label: "Account", icon: User },
  ],
};

interface SidebarProps {
  role: UserRole;
  fullName: string;
  avatarUrl?: string | null;
  roleLabel: string;
  departmentLabel: string;
}

export function Sidebar({
  role,
  fullName,
  avatarUrl,
  roleLabel: roleDisplay,
  departmentLabel: department,
}: SidebarProps) {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const { sidebarOpen, closeSidebar } = useShell();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const items = NAV_BY_ROLE[role];

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <>
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-foreground/20 md:hidden"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar shadow-[4px_0_24px_-12px_rgb(0_0_0/0.08)] transition-transform duration-300 ease-out md:static md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="border-b border-sidebar-border px-5 py-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base font-semibold tracking-tight text-accent">LMS</p>
              <p className="text-xs text-sidebar-muted">Leave & Attendance</p>
            </div>
            <button
              type="button"
              onClick={closeSidebar}
              className="flex h-8 w-8 items-center justify-center rounded-md text-sidebar-muted hover:bg-sidebar-hover md:hidden"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((item) => {
            const active = isActiveNavItem(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeSidebar}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-sidebar-active text-accent-container"
                    : "text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground"
                )}
              >
                {active && (
                  <span className="absolute bottom-2 left-0 top-2 w-0.5 rounded-full bg-accent-container" />
                )}
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 rounded-lg bg-sidebar-hover/60 px-3 py-2.5">
            <UserAvatar
              name={fullName}
              avatarUrl={avatarUrl}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-sidebar-foreground">
                {fullName}
              </p>
              <p className="truncate text-xs text-sidebar-muted">
                {roleDisplay}
                {role !== "admin" && (
                  <>
                    {" · "}
                    {department}
                  </>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-error transition-colors hover:bg-error-muted disabled:opacity-60"
          >
            {isSigningOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}
