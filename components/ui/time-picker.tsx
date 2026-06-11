"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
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
  variant?: "stitch" | "compact";
}

type Period = "AM" | "PM";

function parseTime24(time: string): { hours: number; minutes: number } {
  const [h, m] = time.split(":").map(Number);
  return { hours: h ?? 0, minutes: m ?? 0 };
}

function to24h(h12: number, minutes: number, period: Period): string {
  let hours = h12;
  if (period === "AM") {
    hours = h12 === 12 ? 0 : h12;
  } else {
    hours = h12 === 12 ? 12 : h12 + 12;
  }
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

function from24h(time: string) {
  const { hours, minutes } = parseTime24(time);
  const period: Period = hours >= 12 ? "PM" : "AM";
  const h12 = hours % 12 || 12;
  return { h12, minutes, period };
}

function clampToBounds(
  time24: string,
  minTime?: string,
  maxTime?: string
): string {
  if (minTime && time24 < minTime) return minTime;
  if (maxTime && time24 > maxTime) return maxTime;
  return time24;
}

interface DigitColumnProps {
  value: string;
  onIncrement: () => void;
  onDecrement: () => void;
  ariaLabel: string;
}

function DigitColumn({
  value,
  onIncrement,
  onDecrement,
  ariaLabel,
}: DigitColumnProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onIncrement}
        className="rounded p-0.5 text-muted-foreground transition-colors hover:text-accent"
        aria-label={`Increase ${ariaLabel}`}
      >
        <ChevronUp className="h-6 w-6" />
      </button>
      <div
        className="flex h-20 w-16 items-center justify-center rounded-xl border border-border bg-surface-muted text-[2.25rem] font-semibold leading-[2.75rem] tracking-tight text-foreground"
        aria-live="polite"
        aria-label={ariaLabel}
      >
        {value}
      </div>
      <button
        type="button"
        onClick={onDecrement}
        className="rounded p-0.5 text-muted-foreground transition-colors hover:text-accent"
        aria-label={`Decrease ${ariaLabel}`}
      >
        <ChevronDown className="h-6 w-6" />
      </button>
    </div>
  );
}

export function TimePicker({
  label,
  value,
  onChange,
  minTime,
  maxTime,
  stepMinutes = 5,
  error,
  className,
  variant = "stitch",
}: TimePickerProps) {
  const { h12, minutes, period } = useMemo(() => from24h(value || "09:00"), [value]);

  function emit(nextH12: number, nextMinutes: number, nextPeriod: Period) {
    const time24 = clampToBounds(
      to24h(nextH12, nextMinutes, nextPeriod),
      minTime,
      maxTime
    );
    onChange(time24);
  }

  function bumpHours(delta: number) {
    let next = h12 + delta;
    if (next > 12) next = 1;
    if (next < 1) next = 12;
    emit(next, minutes, period);
  }

  function bumpMinutes(delta: number) {
    let total = minutes + delta;
    while (total < 0) total += 60;
    while (total >= 60) total -= 60;
    const stepped = Math.round(total / stepMinutes) * stepMinutes;
    const next = stepped >= 60 ? 0 : stepped;
    emit(h12, next, period);
  }

  function setPeriod(next: Period) {
    emit(h12, minutes, next);
  }

  const stitchPicker = (
    <div className="flex items-center justify-center gap-4 py-6 md:gap-4">
      <DigitColumn
        value={h12.toString().padStart(2, "0")}
        onIncrement={() => bumpHours(1)}
        onDecrement={() => bumpHours(-1)}
        ariaLabel="Hours"
      />
      <span className="text-[2.25rem] font-bold leading-[2.75rem] text-muted-foreground">
        :
      </span>
      <DigitColumn
        value={minutes.toString().padStart(2, "0")}
        onIncrement={() => bumpMinutes(stepMinutes)}
        onDecrement={() => bumpMinutes(-stepMinutes)}
        ariaLabel="Minutes"
      />
      <div className="ml-2 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => setPeriod("AM")}
          className={cn(
            "rounded-md px-2 py-1 text-xs font-bold transition-colors",
            period === "AM"
              ? "bg-accent text-accent-foreground"
              : "bg-surface-muted text-muted-foreground"
          )}
        >
          AM
        </button>
        <button
          type="button"
          onClick={() => setPeriod("PM")}
          className={cn(
            "rounded-md px-2 py-1 text-xs font-bold transition-colors",
            period === "PM"
              ? "bg-accent text-accent-foreground"
              : "bg-surface-muted text-muted-foreground"
          )}
        >
          PM
        </button>
      </div>
    </div>
  );

  return (
    <div className={cn("flex flex-col", className)}>
      {label && variant !== "stitch" && (
        <span className="mb-1.5 text-sm font-medium text-foreground">{label}</span>
      )}
      {stitchPicker}
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}
