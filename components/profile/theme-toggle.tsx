"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/theme-context";
import type { ThemeMode } from "@/lib/theme/constants";
import { cn } from "@/lib/utils/cn";

const OPTIONS: Array<{
  value: ThemeMode;
  label: string;
  icon: typeof Sun;
  description: string;
}> = [
  {
    value: "light",
    label: "Light",
    icon: Sun,
    description: "Default workspace appearance",
  },
  {
    value: "dark",
    label: "Dark",
    icon: Moon,
    description: "Cinematic low-light theme",
  },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface-elevated micro-shadow">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-foreground">Appearance</h2>
        <p className="mt-0.5 text-xs text-muted">
          Choose how the app looks on this device
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 p-3">
        {OPTIONS.map(({ value, label, icon: Icon, description }) => {
          const active = theme === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              className={cn(
                "flex flex-col items-start gap-2 rounded-lg border px-3 py-3 text-left transition-colors",
                active
                  ? "border-accent-container/40 bg-accent-muted/50 ring-1 ring-accent-container/25"
                  : "border-border-subtle bg-surface-muted/40 hover:border-border hover:bg-surface-muted"
              )}
              aria-pressed={active}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg",
                  active
                    ? "bg-accent-container text-accent-foreground"
                    : "bg-surface-elevated text-muted"
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-sm font-medium text-foreground">
                  {label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                  {description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
