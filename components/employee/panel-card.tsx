import { cn } from "@/lib/utils/cn";

interface PanelCardProps {
  title: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function PanelCard({
  title,
  headerAction,
  children,
  className,
  bodyClassName,
}: PanelCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-border bg-surface-elevated micro-shadow transition-premium",
        className
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-border bg-surface-elevated px-5 py-4">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {headerAction}
      </div>
      <div className={cn("flex flex-1 flex-col p-5", bodyClassName)}>{children}</div>
    </div>
  );
}
