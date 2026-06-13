"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { LeaveBalance } from "@/lib/types/database";
import { LeaveRequestForm } from "@/components/leaves/leave-request-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function LeaveRequestDialog({ balance }: { balance?: LeaveBalance | null }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className="gap-2 micro-shadow"
      >
        <Plus className="h-4 w-4" />
        New Request
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:w-[min(calc(100vw-2rem),32rem)]">
          <DialogHeader>
            <DialogTitle>New Leave Request</DialogTitle>
          </DialogHeader>
          <LeaveRequestForm
            variant="inline"
            balance={balance}
            onSuccess={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
