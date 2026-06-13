"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="top-right"
      offset={12}
      toastOptions={{
        classNames: {
          toast:
            "rounded-md border border-border bg-surface-elevated text-foreground shadow-elevated px-4 py-3",
          title: "text-sm font-medium",
          description: "text-sm text-muted",
          success: "border-success/30 bg-success-muted",
          error: "border-error/30 bg-error-muted",
        },
      }}
      closeButton
    />
  );
}
