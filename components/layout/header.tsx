"use client";

import { Menu } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { roleLabel } from "@/lib/utils/format";
import { useShell } from "./shell-context";

interface HeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function Header({ title, description, actions }: HeaderProps) {
  const { openSidebar } = useShell();
  const { profile } = useAuth();

  return (
    <>
      <header className="glass-header sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-border px-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={openSidebar}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-muted md:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h2 className="truncate text-lg font-semibold tracking-tight text-foreground">
            {title}
          </h2>
        </div>
        <span className="shrink-0 rounded-md bg-accent-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-accent-container">
          {roleLabel(profile.role)}
        </span>
      </header>
      {description && (
        <div className="flex flex-col gap-3 border-b border-border-subtle bg-background/80 px-4 py-3 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p className="text-sm text-muted">{description}</p>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      )}
      {!description && actions ? (
        <div className="flex justify-end border-b border-border-subtle bg-background/80 px-4 py-3 backdrop-blur-sm lg:px-8">
          <div className="shrink-0">{actions}</div>
        </div>
      ) : null}
    </>
  );
}
