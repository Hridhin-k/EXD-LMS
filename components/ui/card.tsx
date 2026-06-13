import { cn } from "@/lib/utils/cn";

export type SurfaceTint =
  | "none"
  | "accent"
  | "success"
  | "warning"
  | "info"
  | "rose";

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
  none: "bg-background",
  accent: "bg-accent-muted/25",
  success: "bg-success-muted/35",
  warning: "bg-warning-muted/35",
  info: "bg-info-muted/40",
  rose: "bg-error-muted/30",
};

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
  headerAction?: React.ReactNode;
  tint?: SurfaceTint;
}

export function Card({
  children,
  className,
  title,
  description,
  headerAction,
  tint = "none",
}: CardProps) {
  return (
    <div
      className={cn(
        "app-card cinematic-panel-interactive overflow-hidden rounded-xl border transition-all",
        tintSurface[tint],
        tintBorder[tint],
        tint !== "none" && tintBar[tint],
        className
      )}
    >
      {(title || description || headerAction) && (
        <div
          className={cn(
            "flex items-center justify-between gap-4 border-b border-border-subtle px-5 py-4 sm:px-6",
            tintHeader[tint]
          )}
        >
          <div>
            {title && (
              <h3 className="text-base font-semibold text-foreground">{title}</h3>
            )}
            {description && (
              <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
            )}
          </div>
          {headerAction}
        </div>
      )}
      {children}
    </div>
  );
}

export function CardBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("p-5 sm:p-6", className)}>{children}</div>;
}
