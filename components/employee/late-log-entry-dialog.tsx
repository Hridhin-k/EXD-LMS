"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { LateArrivalForm } from "@/components/late/late-arrival-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:w-[min(calc(100vw-2rem),28rem)]">
          <DialogHeader>
            <DialogTitle>Log Late Arrival</DialogTitle>
          </DialogHeader>
          <LateArrivalForm variant="inline" onSuccess={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
