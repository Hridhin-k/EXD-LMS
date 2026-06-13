import { cn } from "@/lib/utils/cn";
import { Header } from "./header";

export type PageShellVariant = "default" | "workspace" | "compact";

const variantClasses: Record<PageShellVariant, string> = {
  default: "space-y-6 p-6 lg:p-8",
  workspace: "mx-auto max-w-6xl space-y-6 p-6 lg:p-8",
  compact: "space-y-6 p-4 lg:p-5",
};

interface PageShellProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  variant?: PageShellVariant;
  children: React.ReactNode;
  className?: string;
}

export function PageShell({
  title,
  description,
  actions,
  variant = "default",
  children,
  className,
}: PageShellProps) {
  return (
    <>
      <Header title={title} description={description} actions={actions} />
      <div className={cn(variantClasses[variant], className)}>{children}</div>
    </>
  );
}
