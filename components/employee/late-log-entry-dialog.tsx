"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { LateArrivalForm } from "@/components/late/late-arrival-form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface LateLogEntryDialogProps {
  className?: string;
}

export function LateLogEntryDialog({ className }: LateLogEntryDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className={cn("gap-2 micro-shadow", className)}
      >
        <Plus className="h-4 w-4" />
        Log New Entry
      </Button>

      {open && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="late-log-dialog-title"
          onClick={() => setOpen(false)}
        >
          <div
            className="animate-expand-in w-full max-w-md rounded-xl border border-border bg-surface-elevated p-6 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3
                id="late-log-dialog-title"
                className="text-base font-semibold text-foreground"
              >
                Log Late Arrival
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-surface-muted"
              >
                Close
              </button>
            </div>
            <LateArrivalForm variant="inline" onSuccess={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
