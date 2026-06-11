import { cn } from "@/lib/utils/cn";

interface ListRowProps {
  children: React.ReactNode;
  className?: string;
}

export function ListRow({ children, className }: ListRowProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface px-4 py-3 transition-premium hover:bg-surface-muted/60 hover:border-border",
        className
      )}
    >
      {children}
    </div>
  );
}
