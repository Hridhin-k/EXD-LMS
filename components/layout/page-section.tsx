import { cn } from "@/lib/utils/cn";

interface PageSectionProps {
  title?: string;
  description?: string;
  bordered?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function PageSection({
  title,
  description,
  bordered = false,
  children,
  className,
}: PageSectionProps) {
  return (
    <section
      className={cn(bordered && "border-t border-border pt-6", className)}
    >
      {(title || description) && (
        <div className="mb-4">
          {title && (
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
          )}
          {description && (
            <p className="mt-1 text-sm text-muted">{description}</p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
