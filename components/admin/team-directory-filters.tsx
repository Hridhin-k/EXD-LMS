"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { DEPARTMENTS } from "@/lib/constants";
import type { TeamDirectoryParams } from "@/lib/team-directory";
import { buildTeamDirectoryUrl } from "@/lib/team-directory";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils/cn";

const SORT_OPTIONS = [
  { value: "name-asc" as const, label: "Name (A–Z)" },
  { value: "role-leadership" as const, label: "Role (Leaders first)" },
  { value: "newest" as const, label: "Newest first" },
];

interface TeamDirectoryFiltersProps {
  filters: TeamDirectoryParams;
}

export function TeamDirectoryFilters({ filters }: TeamDirectoryFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState(filters.q ?? "");

  useEffect(() => {
    setQ(filters.q ?? "");
  }, [filters.q]);

  useEffect(() => {
    const next = q.trim() || undefined;
    const current = filters.q;
    if (next === current) return;

    const timer = setTimeout(() => {
      startTransition(() => {
        router.push(
          buildTeamDirectoryUrl({ ...filters, q: next })
        );
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [q, filters.q, filters.department, filters.sort, router]);

  function navigate(patch: Partial<TeamDirectoryParams>) {
    startTransition(() => {
      router.push(buildTeamDirectoryUrl({ ...filters, ...patch }));
    });
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-4 transition-opacity duration-200 lg:flex-row lg:items-center lg:justify-between",
        isPending && "pointer-events-none opacity-60"
      )}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative min-w-[280px] md:min-w-[320px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, role or email…"
            aria-label="Search members"
            className="form-field-surface h-9 w-full rounded-md border border-border py-2 pl-10 pr-3 text-sm outline-none transition-colors focus:border-accent-container focus:ring-2 focus:ring-ring/40"
          />
        </div>

        <div className="flex gap-0.5 rounded-md border border-border bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => navigate({ department: "all" })}
            className={cn(
              "rounded-sm px-3 py-1.5 text-xs font-medium transition-colors",
              filters.department === "all"
                ? "bg-surface-elevated text-accent-container shadow-micro"
                : "text-muted hover:bg-surface-elevated/50 hover:text-foreground"
            )}
          >
            All Departments
          </button>
          {DEPARTMENTS.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => navigate({ department: d.value })}
              className={cn(
                "rounded-sm px-3 py-1.5 text-xs font-medium transition-colors",
                filters.department === d.value
                  ? "bg-surface-elevated text-accent-container shadow-micro"
                  : "text-muted hover:bg-surface-elevated/50 hover:text-foreground"
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <Select
        label="Sort by"
        value={filters.sort}
        options={SORT_OPTIONS}
        onChange={(sort) => navigate({ sort })}
        className="w-full min-w-[200px] sm:w-auto"
      />
    </div>
  );
}
