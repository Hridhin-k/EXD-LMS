"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  CalendarDays,
  ClipboardCheck,
  Clock,
  LayoutDashboard,
  LogOut,
  Mail,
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

const EMPLOYEE_NAV: NavItem[] = [
  { href: "/employee", label: "Dashboard", icon: LayoutDashboard },
  { href: "/employee/leaves", label: "Leave Requests", icon: CalendarDays },
  { href: "/employee/late", label: "Late Arrivals", icon: Clock },
  { href: "/employee/profile", label: "Account", icon: User },
];

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  employee: EMPLOYEE_NAV,
  intern: EMPLOYEE_NAV,
  manager: [
    { href: "/manager", label: "Dashboard", icon: LayoutDashboard },
    { href: "/manager/approvals", label: "Approvals", icon: ClipboardCheck },
    { href: "/manager/late", label: "Late Monitoring", icon: Activity },
    { href: "/manager/profile", label: "Account", icon: User },
  ],
  admin: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/approvals", label: "Approvals", icon: ClipboardCheck },
    { href: "/admin/late", label: "Late Monitoring", icon: Activity },
    { href: "/admin/invites", label: "Invitations", icon: Mail },
    { href: "/admin/users", label: "Team", icon: Users },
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
  const items = NAV_BY_ROLE[role];

  return (
    <>
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar shadow-micro transition-transform duration-200 ease-out lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-sidebar-border px-5 py-6">
          <div>
            <p className="text-base font-semibold tracking-tight text-accent">
              LMS
            </p>
            <p className="text-xs text-sidebar-muted">Leave & Attendance</p>
          </div>
          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-lg p-1.5 text-sidebar-muted hover:bg-sidebar-hover lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeSidebar}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-premium",
                  active
                    ? "bg-sidebar-active font-semibold text-accent-container"
                    : "text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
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
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-error transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
