"use client";

import * as Popover from "@radix-ui/react-popover";
import { Clock } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils/cn";

interface TimePickerProps {
  label?: string;
  value: string;
  onChange: (time: string) => void;
  minTime?: string;
  maxTime?: string;
  stepMinutes?: number;
  error?: string;
  className?: string;
}

function parseTime(time: string): { hours: number; minutes: number } {
  const [h, m] = time.split(":").map(Number);
  return { hours: h ?? 0, minutes: m ?? 0 };
}

function formatDisplay(time: string): string {
  const { hours, minutes } = parseTime(time);
  const period = hours >= 12 ? "PM" : "AM";
  const h12 = hours % 12 || 12;
  return `${h12}:${minutes.toString().padStart(2, "0")} ${period}`;
}

function generateSlots(stepMinutes: number, minTime?: string, maxTime?: string) {
  const slots: string[] = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += stepMinutes) {
      const time = `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
      if (minTime && time < minTime) continue;
      if (maxTime && time > maxTime) continue;
      slots.push(time);
    }
  }
  return slots;
}

export function TimePicker({
  label,
  value,
  onChange,
  minTime,
  maxTime,
  stepMinutes = 15,
  error,
  className,
}: TimePickerProps) {
  const slots = useMemo(
    () => generateSlots(stepMinutes, minTime, maxTime),
    [stepMinutes, minTime, maxTime]
  );

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <span className="text-sm font-medium text-stone-700">{label}</span>
      )}
      <Popover.Root>
        <Popover.Trigger
          className={cn(
            "flex h-10 w-full items-center gap-2.5 rounded-xl border border-stone-200 bg-white px-3.5 text-sm shadow-sm transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-stone-200 data-[state=open]:border-stone-400",
            error && "border-red-300",
            !value && "text-stone-400"
          )}
        >
          <Clock className="h-4 w-4 shrink-0 text-stone-400" />
          <span>{value ? formatDisplay(value) : "Select time"}</span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="z-50 max-h-64 w-[var(--radix-popover-trigger-width)] overflow-y-auto rounded-xl border border-stone-200 bg-white p-1 shadow-lg"
            sideOffset={4}
            align="start"
          >
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => onChange(slot)}
                className={cn(
                  "flex w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-stone-100",
                  value === slot && "bg-stone-900 font-medium text-white hover:bg-stone-800"
                )}
              >
                {formatDisplay(slot)}
              </button>
            ))}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
