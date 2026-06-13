import { cn } from "@/lib/utils/cn";

interface ListRowProps {
  children: React.ReactNode;
  className?: string;
}

export function ListRow({ children, className }: ListRowProps) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-wrap items-center justify-between gap-3 rounded-md border border-border-subtle bg-surface-elevated px-4 py-2.5 transition-colors hover:border-border hover:bg-surface-muted/40",
        className
      )}
    >
      {children}
    </div>
  );
}
