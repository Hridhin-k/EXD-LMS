"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfMonth,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

interface DateRangePickerProps {
  label?: string;
  value: DateRange;
  onChange: (range: DateRange) => void;
  minDate?: Date;
  maxDate?: Date;
  error?: string;
  className?: string;
  /** Inline Stitch calendar (default) or compact popover trigger */
  variant?: "stitch" | "compact";
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

function mondayBasedOffset(date: Date) {
  return (date.getDay() + 6) % 7;
}

export function DateRangePicker({
  label = "Select Date Range",
  value,
  onChange,
  minDate,
  maxDate,
  error,
  className,
  variant = "stitch",
}: DateRangePickerProps) {
  const [viewMonth, setViewMonth] = useState(value.from ?? new Date());
  const [hoverDate, setHoverDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingBlanks = mondayBasedOffset(monthStart);
  const previewEnd = value.to ?? hoverDate;

  function startOfDay(d: Date) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  function isDisabled(day: Date) {
    const dayStart = startOfDay(day);
    if (minDate && isBefore(dayStart, startOfDay(minDate))) return true;
    if (maxDate && isAfter(dayStart, startOfDay(maxDate))) return true;
    return false;
  }

  function isInRange(day: Date) {
    if (!value.from || !previewEnd) return false;
    const start = isBefore(value.from, previewEnd) ? value.from : previewEnd;
    const end = isAfter(value.from, previewEnd) ? value.from : previewEnd;
    return (
      (isAfter(day, start) || isSameDay(day, start)) &&
      (isBefore(day, end) || isSameDay(day, end))
    );
  }

  function handleDayClick(day: Date) {
    if (isDisabled(day)) return;

    if (!value.from || (value.from && value.to)) {
      onChange({ from: day, to: null });
      return;
    }

    if (isBefore(day, value.from)) {
      onChange({ from: day, to: value.from });
      return;
    }

    onChange({ from: value.from, to: day });
  }

  const calendar = (
    <div className="flex flex-col gap-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-bold text-foreground">{label}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewMonth(subMonths(viewMonth, 1))}
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-surface-muted"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[7.5rem] text-center text-xs font-bold text-foreground">
            {format(viewMonth, "MMMM yyyy")}
          </span>
          <button
            type="button"
            onClick={() => setViewMonth(addMonths(viewMonth, 1))}
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-surface-muted"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-1 text-center text-[10px] font-bold uppercase text-muted-foreground/50"
          >
            {day}
          </div>
        ))}

        {Array.from({ length: leadingBlanks }).map((_, i) => (
          <div key={`blank-${i}`} className="h-10" aria-hidden />
        ))}

        {days.map((day) => {
          const isStart = value.from && isSameDay(day, value.from);
          const isEnd = value.to && isSameDay(day, value.to);
          const inRange = isInRange(day);
          const inMiddle = inRange && !isStart && !isEnd;
          const disabled = isDisabled(day);
          const outsideMonth = !isSameMonth(day, viewMonth);

          return (
            <button
              key={day.toISOString()}
              type="button"
              disabled={disabled}
              onClick={() => handleDayClick(day)}
              onMouseEnter={() => value.from && !value.to && setHoverDate(day)}
              onMouseLeave={() => setHoverDate(null)}
              className={cn(
                "mx-auto flex h-11 w-11 items-center justify-center rounded-xl text-base transition-premium pressable",
                outsideMonth && "text-muted-foreground/40",
                isStart &&
                  "rounded-lg bg-accent font-bold text-accent-foreground",
                isEnd &&
                  "rounded-lg bg-accent font-bold text-accent-foreground",
                inMiddle &&
                  "bg-accent-muted/60 font-medium text-accent-container",
                !inRange &&
                  !isStart &&
                  !isEnd &&
                  "rounded-lg text-foreground hover:bg-surface-muted",
                disabled && "cursor-not-allowed opacity-30"
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );

  if (variant === "compact") {
    return (
      <div className={cn("flex flex-col gap-1.5", className)}>
        {calendar}
        {error && <p className="text-xs text-error">{error}</p>}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col", className)}>
      {calendar}
      {error && <p className="mt-2 text-xs text-error">{error}</p>}
    </div>
  );
}
