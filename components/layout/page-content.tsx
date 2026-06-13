import { cn } from "@/lib/utils/cn";

interface PageContentProps {
  children: React.ReactNode;
  className?: string;
}

export function PageContent({ children, className }: PageContentProps) {
  return (
    <div
      className={cn(
        "animate-panel-reveal relative z-10 mx-auto w-full max-w-7xl space-y-10 p-6 lg:p-10",
        className
      )}
    >
      {children}
    </div>
  );
}
