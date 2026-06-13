/** Subtle bar colors for charts — low opacity, full on hover */
export const CHART_BAR_SPECTRUM = [
  "bg-accent-container/42 group-hover:bg-accent-container/65",
  "bg-tertiary/38 group-hover:bg-tertiary/60",
  "bg-warning/35 group-hover:bg-warning/55",
  "bg-accent-container/28 group-hover:bg-accent-container/48",
] as const;

export function chartBarClass(index: number): string {
  return CHART_BAR_SPECTRUM[index % CHART_BAR_SPECTRUM.length];
}

export function lateOffsetBarClass(offsetMinutes: number): string {
  if (offsetMinutes <= 15) {
    return "bg-tertiary/38 group-hover:bg-tertiary/58";
  }
  if (offsetMinutes <= 30) {
    return "bg-warning/38 group-hover:bg-warning/58";
  }
  return "bg-error/32 group-hover:bg-error/50";
}
