"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlarmClock } from "lucide-react";
import { createLateArrival } from "@/lib/actions/late-arrivals";
import { OFFICE_START_TIME } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { TimePicker } from "@/components/ui/time-picker";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardBody } from "@/components/ui/card";
import { PanelCard } from "@/components/employee/panel-card";

interface LateArrivalFormProps {
  variant?: "default" | "panel" | "inline";
  onSuccess?: () => void;
}

export function LateArrivalForm({
  variant = "default",
  onSuccess,
}: LateArrivalFormProps) {
  const router = useRouter();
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
      router.refresh();
      onSuccess?.();
    });
  }

  const formId = "late-arrival-form";

  const formFields = (
    <>
      {(variant === "panel" || variant === "inline") && (
        <p className="text-sm italic text-muted">
          Select expected clock-in time for today.
        </p>
      )}
      <TimePicker
        label={variant === "default" ? "Arrival Time" : undefined}
        variant="stitch"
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
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
      {success && (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Late arrival logged successfully.
        </p>
      )}
      <Button
        type="submit"
        disabled={isPending}
        className={
          variant === "panel" || variant === "inline"
            ? "mt-auto w-full"
            : "w-full sm:w-auto"
        }
        variant={variant === "panel" ? "secondary" : "primary"}
      >
        {(variant === "panel" || variant === "inline") && (
          <AlarmClock className="mr-2 h-4 w-4" />
        )}
        {isPending ? "Submitting…" : "Log Late Arrival"}
      </Button>
    </>
  );

  if (variant === "inline") {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {formFields}
      </form>
    );
  }

  if (variant === "panel") {
    return (
      <PanelCard title="Log Late Arrival" className="h-full">
        <form id={formId} onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
          {formFields}
        </form>
      </PanelCard>
    );
  }

  return (
    <Card
      title="Report Late Arrival"
      description="Log today's late arrival with your actual check-in time"
    >
      <CardBody>
        <form onSubmit={handleSubmit} className="space-y-5">
          {formFields}
        </form>
      </CardBody>
    </Card>
  );
}
