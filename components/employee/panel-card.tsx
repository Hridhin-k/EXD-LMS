import type { SurfaceTint } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

const tintSurface: Record<SurfaceTint, string> = {
  none: "bg-surface-elevated",
  accent: "surface-tint-accent",
  success: "surface-tint-success",
  warning: "surface-tint-warning",
  info: "surface-tint-info",
  rose: "surface-tint-rose",
};

const tintBorder: Record<SurfaceTint, string> = {
  none: "border-border",
  accent: "border-accent-container/12",
  success: "border-success/12",
  warning: "border-warning/12",
  info: "border-info/12",
  rose: "border-error/10",
};

const tintBar: Record<SurfaceTint, string> = {
  none: "",
  accent: "card-accent-top accent-bar-accent",
  success: "card-accent-top accent-bar-success",
  warning: "card-accent-top accent-bar-warning",
  info: "card-accent-top accent-bar-info",
  rose: "card-accent-top accent-bar-rose",
};

const tintHeader: Record<SurfaceTint, string> = {
  none: "bg-surface-elevated",
  accent: "bg-accent-muted/20",
  success: "bg-success-muted/30",
  warning: "bg-warning-muted/30",
  info: "bg-info-muted/35",
  rose: "bg-error-muted/25",
};

interface PanelCardProps {
  title: string;
  description?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  tint?: SurfaceTint;
}

export function PanelCard({
  title,
  description,
  headerAction,
  children,
  className,
  bodyClassName,
  tint = "none",
}: PanelCardProps) {
  return (
    <div
      className={cn(
        "app-card flex flex-col overflow-hidden rounded-lg border transition-colors",
        tintSurface[tint],
        tintBorder[tint],
        tint !== "none" && tintBar[tint],
        className
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-4 border-b border-border-subtle px-5 py-4 sm:px-6",
          tintHeader[tint]
        )}
      >
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {headerAction}
      </div>
      <div className={cn("flex flex-1 flex-col p-5 sm:p-6", bodyClassName)}>
        {children}
      </div>
    </div>
  );
}
