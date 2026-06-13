"use client";

import { CalendarDays, Clock } from "lucide-react";
import { DEFAULT_LEAVE_BALANCES } from "@/lib/constants";
import type { MemberAttendanceStats } from "@/lib/utils/member-attendance-stats";
import { MiniBarChart } from "@/components/ui/mini-bar-chart";
import { cn } from "@/lib/utils/cn";

function MetricRing({
  label,
  value,
  suffix = "%",
  accent = "accent",
}: {
  label: string;
  value: number;
  suffix?: string;
  accent?: "accent" | "tertiary" | "error";
}) {
  const strokeColors = {
    accent: "stroke-accent-container",
    tertiary: "stroke-tertiary",
    error: "stroke-error",
  };
  const textColors = {
    accent: "text-accent-container",
    tertiary: "text-tertiary",
    error: "text-error",
  };
  const circumference = 2 * Math.PI * 30;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-muted/40 px-3 py-3">
      <div className="relative h-16 w-16">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 68 68">
          <circle
            cx="34"
            cy="34"
            r="30"
            fill="none"
            strokeWidth="5"
            className="stroke-surface-muted"
          />
          <circle
            cx="34"
            cy="34"
            r="30"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            className={cn(
              "transition-all duration-700 ease-out",
              strokeColors[accent]
            )}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={cn(
              "text-base font-semibold tabular-nums",
              textColors[accent]
            )}
          >
            {value}
            <span className="text-[10px] font-medium">{suffix}</span>
          </span>
        </div>
      </div>
      <p className="text-center text-[10px] font-semibold leading-tight text-muted">
        {label}
      </p>
    </div>
  );
}

function LeaveTypeBar({
  label,
  remaining,
  total,
  usedPct,
  color,
}: {
  label: string;
  remaining: number;
  total: number;
  usedPct: number;
  color: string;
}) {
  const used = Math.max(0, total - remaining);
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-foreground">{label}</span>
        <span className="tabular-nums text-muted">
          {remaining} left · {used} used
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out",
            color
          )}
          style={{ width: `${usedPct}%` }}
        />
      </div>
      <p className="text-[10px] text-muted">{usedPct}% of {total} days used</p>
    </div>
  );
}

interface MemberAttendanceInsightsProps {
  stats: MemberAttendanceStats;
}

export function MemberAttendanceInsights({ stats }: MemberAttendanceInsightsProps) {
  const { leave, late } = stats;

  const trendData = late.trend.map((d) => ({
    key: d.date,
    value: d.hasEntry ? d.offsetMinutes : 0,
    active: d.hasEntry,
  }));

  return (
    <section className="app-card surface-tint-accent card-accent-top accent-bar-accent animate-fade-in flex h-full flex-col overflow-hidden rounded-2xl border border-accent-container/12 p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-muted text-accent-container">
          <CalendarDays className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">
          Leave & attendance summary
        </h3>
      </div>

      <p className="mb-3 text-xs text-muted">
        At-a-glance view for this member. Leave bars show days used out of yearly
        allowance; late frequency is late days in the last 30 working days.
      </p>

      <div className="grid grid-cols-2 gap-2">
        <MetricRing
          label="Leave used (all types)"
          value={leave.utilizationPct}
          accent="accent"
        />
        <MetricRing
          label="Late days (last 30d)"
          value={late.frequencyPct}
          accent={late.frequencyPct > 25 ? "error" : "tertiary"}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-lg border border-success/15 bg-success-muted/50 px-2 py-2 text-center">
          <p className="text-[9px] font-bold uppercase tracking-wider text-success/80">
            Approval rate
          </p>
          <p className="text-base font-bold tabular-nums text-tertiary">
            {leave.approvalRatePct}%
          </p>
          <p className="text-[9px] text-muted">of decided requests</p>
        </div>
        <div className="rounded-lg border border-accent-container/15 bg-accent-muted/40 px-2 py-2 text-center">
          <p className="text-[9px] font-bold uppercase tracking-wider text-accent-container/80">
            Days off (YTD)
          </p>
          <p className="text-base font-bold tabular-nums text-accent-container">
            {leave.approvedDaysYtd}
          </p>
          <p className="text-[9px] text-muted">approved working days</p>
        </div>
        <div className="rounded-lg border border-warning/15 bg-warning-muted/50 px-2 py-2 text-center">
          <p className="text-[9px] font-bold uppercase tracking-wider text-warning/80">
            Pending leave
          </p>
          <p className="text-base font-bold tabular-nums text-warning">
            {leave.pendingCount}
          </p>
          <p className="text-[9px] text-muted">awaiting decision</p>
        </div>
        <div className="rounded-lg border border-error/15 bg-error-muted/40 px-2 py-2 text-center">
          <p className="text-[9px] font-bold uppercase tracking-wider text-error/80">
            Late logs (30d)
          </p>
          <p className="text-base font-bold tabular-nums text-error">
            {late.countLast30Days}
          </p>
          <p className="text-[9px] text-muted">entries logged</p>
        </div>
      </div>

      <div className="mt-3 grid flex-1 gap-3 sm:grid-cols-2">
        <div className="space-y-2 rounded-lg border border-accent-container/10 bg-accent-muted/20 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Leave balance
          </p>
          <LeaveTypeBar
            label="Annual"
            remaining={leave.balances.annual}
            total={DEFAULT_LEAVE_BALANCES.annual}
            usedPct={leave.usedPctByType.annual}
            color="bg-accent-container"
          />
          <LeaveTypeBar
            label="Casual"
            remaining={leave.balances.casual}
            total={DEFAULT_LEAVE_BALANCES.casual}
            usedPct={leave.usedPctByType.casual}
            color="bg-tertiary"
          />
          <LeaveTypeBar
            label="Sick"
            remaining={leave.balances.sick}
            total={DEFAULT_LEAVE_BALANCES.sick}
            usedPct={leave.usedPctByType.sick}
            color="bg-error"
          />
        </div>

        <div className="flex flex-col rounded-lg border border-warning/10 bg-warning-muted/25 p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-warning" />
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Late trend
              </p>
            </div>
            {late.avgOffsetMinutes != null && (
              <span className="text-[10px] font-medium text-muted">
                +{late.avgOffsetMinutes}m avg
              </span>
            )}
          </div>
          {trendData.some((d) => d.value > 0) ? (
            <MiniBarChart
              data={trendData}
              height={52}
              showLabels
              barClassName="bg-accent-container/50 hover:bg-accent-container"
              emptyClassName="bg-warning/10"
              colorMode="spectrum"
            />
          ) : (
            <p className="flex flex-1 items-center justify-center text-center text-xs text-muted">
              No late logs in 30 days
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function MemberAttendanceInsightsSkeleton() {
  return (
    <section className="flex h-full min-h-[280px] animate-pulse flex-col rounded-xl border border-border bg-surface-elevated p-4">
      <div className="mb-3 h-7 w-40 rounded bg-surface-muted" />
      <div className="grid grid-cols-2 gap-2">
        <div className="h-24 rounded-xl bg-surface-muted" />
        <div className="h-24 rounded-xl bg-surface-muted" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 rounded-lg bg-surface-muted" />
        ))}
      </div>
      <div className="mt-3 grid flex-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-surface-muted" />
        <div className="rounded-lg bg-surface-muted" />
      </div>
    </section>
  );
}
