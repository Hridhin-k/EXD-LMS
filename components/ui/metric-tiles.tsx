import { cn } from "@/lib/utils/cn";

export interface MetricTile {
  key: string;
  label: string;
  value: number | string;
  tone?: string;
}

interface MetricTilesProps {
  tiles: MetricTile[];
  className?: string;
}

export function MetricTiles({ tiles, className }: MetricTilesProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-4",
        className
      )}
    >
      {tiles.map((tile) => (
        <div
          key={tile.key}
          className="rounded-xl border border-border bg-surface-elevated px-4 py-3"
        >
          <p className="text-xs text-muted">{tile.label}</p>
          <p
            className={cn(
              "mt-1 text-2xl font-semibold tabular-nums",
              tile.tone ?? "text-foreground"
            )}
          >
            {tile.value}
          </p>
        </div>
      ))}
    </div>
  );
}
