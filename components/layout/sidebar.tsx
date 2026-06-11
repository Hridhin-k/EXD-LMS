"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { UserRole } from "@/lib/types/database";
import { cn } from "@/lib/utils/cn";

interface NavItem {
  href: string;
  label: string;
}

const EMPLOYEE_NAV: NavItem[] = [
  { href: "/employee", label: "Overview" },
  { href: "/employee/leaves", label: "Leave Requests" },
  { href: "/employee/late", label: "Late Arrivals" },
  { href: "/employee/profile", label: "Profile" },
];

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  employee: EMPLOYEE_NAV,
  intern: EMPLOYEE_NAV,
  manager: [
    { href: "/manager", label: "Overview" },
    { href: "/manager/approvals", label: "Approvals" },
    { href: "/manager/late", label: "Late Monitoring" },
    { href: "/manager/profile", label: "Profile" },
  ],
  admin: [
    { href: "/admin", label: "Overview" },
    { href: "/admin/approvals", label: "Approvals" },
    { href: "/admin/late", label: "Late Monitoring" },
    { href: "/admin/invites", label: "Invitations" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/analytics", label: "Analytics" },
    { href: "/admin/profile", label: "Profile" },
  ],
};

interface SidebarProps {
  role: UserRole;
  fullName: string;
  departmentLabel: string;
}

export function Sidebar({ role, fullName, departmentLabel }: SidebarProps) {
  const pathname = usePathname();
  const items = NAV_BY_ROLE[role];

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-stone-200 bg-white">
      <div className="border-b border-stone-100 px-6 py-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400">
          Attend
        </p>
        <h1 className="mt-1 text-lg font-semibold tracking-tight text-stone-900">
          Leave & Time
        </h1>
      </div>
      <nav className="flex-1 space-y-0.5 p-4">
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-stone-100 px-6 py-5">
        <p className="truncate text-sm font-medium text-stone-900">{fullName}</p>
        <p className="mt-0.5 text-xs text-stone-500">
          <span className="capitalize">{role}</span>
          {" · "}
          {departmentLabel}
        </p>
      </div>
    </aside>
  );
}
