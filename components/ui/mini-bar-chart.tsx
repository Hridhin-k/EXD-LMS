"use client";

import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils/cn";

interface MiniBarChartProps {
  data: { key: string; value: number; active?: boolean }[];
  maxValue?: number;
  height?: number;
  barClassName?: string;
  emptyClassName?: string;
  showLabels?: boolean;
  className?: string;
}

export function MiniBarChart({
  data,
  maxValue,
  height = 72,
  barClassName = "bg-accent-container/50 group-hover:bg-accent-container",
  emptyClassName = "bg-accent-container/10",
  showLabels = false,
  className,
}: MiniBarChartProps) {
  const max = maxValue ?? Math.max(...data.map((d) => d.value), 1);

  return (
    <div className={cn("w-full", className)}>
      <div
        className="flex items-end justify-between gap-px"
        style={{ height }}
      >
        {data.map((point) => {
          const heightPct =
            point.value > 0
              ? Math.max(12, Math.round((point.value / max) * 100))
              : 8;
          return (
            <div
              key={point.key}
              className="group flex h-full flex-1 flex-col justify-end"
            >
              <div
                className={cn(
                  "w-full rounded-t-sm transition-all duration-500 ease-out",
                  point.active !== false && point.value > 0
                    ? barClassName
                    : emptyClassName
                )}
                style={{ height: `${heightPct}%` }}
              />
            </div>
          );
        })}
      </div>
      {showLabels && data.length > 0 && (
        <div className="mt-2 flex justify-between text-[10px] font-medium text-muted-foreground">
          <span>
            {format(parseISO(data[0].key), "d MMM")}
          </span>
          <span>
            {format(parseISO(data[data.length - 1].key), "d MMM")}
          </span>
        </div>
      )}
    </div>
  );
}
