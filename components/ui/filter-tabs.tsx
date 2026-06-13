"use client";

import { cn } from "@/lib/utils/cn";

export interface FilterTab<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface FilterTabsProps<T extends string> {
  tabs: FilterTab<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}

export function FilterTabs<T extends string>({
  tabs,
  value,
  onChange,
  label = "Filter",
  className,
}: FilterTabsProps<T>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-border bg-surface-elevated p-4 micro-shadow md:flex-row md:items-center md:justify-between",
        className
      )}
    >
      <p className="text-sm font-medium text-foreground">{label}</p>
      <div className="flex rounded-lg bg-surface-muted p-1">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              "rounded-md px-4 py-1.5 text-xs font-medium transition-colors",
              value === tab.value
                ? "bg-surface-elevated font-semibold text-accent-container shadow-sm"
                : "text-muted hover:text-foreground"
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1 tabular-nums text-muted-foreground">
                ({tab.count})
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
