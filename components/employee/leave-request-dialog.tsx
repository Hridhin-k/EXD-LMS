"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { LeaveRequestForm } from "@/components/leaves/leave-request-form";
import { Button } from "@/components/ui/button";

export function LeaveRequestDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)} className="gap-2 micro-shadow">
        <Plus className="h-4 w-4" />
        New Request
      </Button>

      {open && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-request-dialog-title"
          onClick={() => setOpen(false)}
        >
          <div
            className="animate-expand-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-surface-elevated p-6 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3
                id="leave-request-dialog-title"
                className="text-base font-semibold text-foreground"
              >
                New Leave Request
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-surface-muted"
              >
                Close
              </button>
            </div>
            <LeaveRequestForm variant="inline" onSuccess={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
