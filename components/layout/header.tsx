"use client";

import { Menu } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { roleLabel } from "@/lib/utils/format";
import { useShell } from "./shell-context";

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps) {
  const { openSidebar } = useShell();
  const { profile } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-border bg-surface-elevated/95 px-4 backdrop-blur-sm transition-premium lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={openSidebar}
            className="rounded-lg p-2 text-muted hover:bg-surface-muted lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h2 className="truncate text-base font-semibold tracking-tight text-foreground lg:text-lg">
            {title}
          </h2>
        </div>
        <span className="shrink-0 rounded bg-surface-muted px-2.5 py-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {roleLabel(profile.role)}
        </span>
      </header>
      {description && (
        <div className="border-b border-border-subtle bg-background px-4 py-4 lg:px-6">
          <p className="text-sm text-muted">{description}</p>
        </div>
      )}
    </>
  );
}
