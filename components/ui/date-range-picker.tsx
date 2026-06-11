"use client";

import * as Popover from "@radix-ui/react-popover";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isWeekend,
  startOfMonth,
  subMonths,
} from "date-fns";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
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
}

function formatRange(range: DateRange): string {
  if (range.from && range.to) {
    return `${format(range.from, "MMM d, yyyy")} – ${format(range.to, "MMM d, yyyy")}`;
  }
  if (range.from) {
    return `${format(range.from, "MMM d, yyyy")} – Select end`;
  }
  return "Select date range";
}

export function DateRangePicker({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  error,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(value.from ?? new Date());
  const [hoverDate, setHoverDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const leadingBlanks = monthStart.getDay();
  const previewEnd = value.to ?? hoverDate;

  function isDisabled(day: Date) {
    if (minDate && isBefore(day, minDate)) return true;
    if (maxDate && isAfter(day, maxDate)) return true;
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
      setOpen(false);
      return;
    }

    onChange({ from: value.from, to: day });
    setOpen(false);
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <span className="text-sm font-medium text-stone-700">{label}</span>
      )}
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          className={cn(
            "flex h-10 w-full items-center gap-2.5 rounded-xl border border-stone-200 bg-white px-3.5 text-sm shadow-sm transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-stone-200 data-[state=open]:border-stone-400",
            error && "border-red-300",
            !value.from && "text-stone-400"
          )}
        >
          <Calendar className="h-4 w-4 shrink-0 text-stone-400" />
          <span className="truncate">{formatRange(value)}</span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="z-50 w-[300px] rounded-2xl border border-stone-200 bg-white p-4 shadow-xl"
            sideOffset={4}
            align="start"
          >
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setViewMonth(subMonths(viewMonth, 1))}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold text-stone-800">
                {format(viewMonth, "MMMM yyyy")}
              </span>
              <button
                type="button"
                onClick={() => setViewMonth(addMonths(viewMonth, 1))}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-medium uppercase tracking-wide text-stone-400">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-0.5">
              {Array.from({ length: leadingBlanks }).map((_, i) => (
                <span key={`blank-${i}`} />
              ))}
              {days.map((day) => {
                const selected =
                  (value.from && isSameDay(day, value.from)) ||
                  (value.to && isSameDay(day, value.to));
                const inRange = isInRange(day);
                const disabled = isDisabled(day);

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleDayClick(day)}
                    onMouseEnter={() => value.from && !value.to && setHoverDate(day)}
                    onMouseLeave={() => setHoverDate(null)}
                    className={cn(
                      "relative h-9 rounded-lg text-sm transition-colors",
                      !isSameMonth(day, viewMonth) && "text-stone-300",
                      isSameMonth(day, viewMonth) && "text-stone-700",
                      isWeekend(day) && isSameMonth(day, viewMonth) && "text-stone-400",
                      inRange && !selected && "bg-stone-100",
                      selected && "bg-stone-900 font-medium text-white",
                      disabled && "cursor-not-allowed opacity-30",
                      !disabled && !selected && "hover:bg-stone-100"
                    )}
                  >
                    {format(day, "d")}
                  </button>
                );
              })}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
