"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { DEPARTMENTS } from "@/lib/constants";
import type { TeamDirectoryParams } from "@/lib/team-directory";
import { buildTeamDirectoryUrl } from "@/lib/team-directory";
import { cn } from "@/lib/utils/cn";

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
            aria-label="Search team members"
            className="w-full rounded-xl border border-border bg-surface-elevated py-3 pl-10 pr-4 text-sm micro-shadow outline-none transition-all focus:border-accent-container focus:ring-2 focus:ring-accent-container/20"
          />
        </div>

        <div className="flex gap-1 rounded-xl border border-border bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => navigate({ department: "all" })}
            className={cn(
              "rounded-lg px-4 py-2 text-xs font-bold transition-colors",
              filters.department === "all"
                ? "bg-surface-elevated text-accent-container micro-shadow"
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
                "rounded-lg px-4 py-2 text-xs font-bold transition-colors",
                filters.department === d.value
                  ? "bg-surface-elevated text-accent-container micro-shadow"
                  : "text-muted hover:bg-surface-elevated/50 hover:text-foreground"
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Sort by:
        </span>
        <select
          value={filters.sort}
          onChange={(e) =>
            navigate({ sort: e.target.value as TeamDirectoryParams["sort"] })
          }
          className="cursor-pointer border-none bg-transparent text-sm font-semibold text-foreground outline-none focus:ring-0"
          aria-label="Sort team members"
        >
          <option value="name-asc">Name (A–Z)</option>
          <option value="role-leadership">Role (Leaders first)</option>
          <option value="newest">Newest first</option>
        </select>
      </div>
    </div>
  );
}
