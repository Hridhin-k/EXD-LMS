"use client";

import { useState, useTransition } from "react";
import { createLateArrival } from "@/lib/actions/late-arrivals";
import { OFFICE_START_TIME } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { TimePicker } from "@/components/ui/time-picker";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardBody } from "@/components/ui/card";

export function LateArrivalForm() {
  const [isPending, startTransition] = useTransition();
  const [arrivalTime, setArrivalTime] = useState("09:30");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await createLateArrival({
        date: new Date(),
        arrivalTime,
        reason,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      setSuccess(true);
      setReason("");
    });
  }

  return (
    <Card
      title="Report Late Arrival"
      description="Log today's late arrival with your actual check-in time"
    >
      <CardBody>
        <form onSubmit={handleSubmit} className="space-y-5">
          <TimePicker
            label="Arrival Time"
            value={arrivalTime}
            onChange={setArrivalTime}
            minTime={OFFICE_START_TIME}
            stepMinutes={5}
          />
          <Textarea
            label="Reason / Context"
            placeholder="Traffic, personal appointment, etc."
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
              Late arrival logged successfully.
            </p>
          )}
          <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
            {isPending ? "Submitting…" : "Log Late Arrival"}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
