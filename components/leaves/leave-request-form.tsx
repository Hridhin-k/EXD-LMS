"use client";

import { useState, useTransition } from "react";
import { createLeaveRequest } from "@/lib/actions/leaves";
import { LEAVE_TYPES } from "@/lib/constants";
import type { LeaveType } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { DateRangePicker, type DateRange } from "@/components/ui/date-range-picker";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardBody } from "@/components/ui/card";

export function LeaveRequestForm() {
  const [isPending, startTransition] = useTransition();
  const [leaveType, setLeaveType] = useState<LeaveType>("casual");
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!dateRange.from || !dateRange.to) {
      setError("Please select a complete date range.");
      return;
    }

    startTransition(async () => {
      const result = await createLeaveRequest({
        leaveType,
        startDate: dateRange.from!,
        endDate: dateRange.to!,
        reason,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      setSuccess(true);
      setReason("");
      setDateRange({ from: null, to: null });
      setLeaveType("casual");
    });
  }

  return (
    <Card title="Request Leave" description="Submit a new leave application">
      <CardBody>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Select
            label="Leave Type"
            value={leaveType}
            options={LEAVE_TYPES}
            onChange={setLeaveType}
          />
          <DateRangePicker
            label="Date Range"
            value={dateRange}
            onChange={setDateRange}
            minDate={new Date()}
          />
          <Textarea
            label="Reason"
            placeholder="Briefly describe the reason for your leave…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {success && (
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Leave request submitted successfully.
            </p>
          )}
          <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
            {isPending ? "Submitting…" : "Submit Request"}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
