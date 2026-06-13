import { Card, CardBody, type SurfaceTint } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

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
    <Card
      title={title}
      description={description}
      headerAction={headerAction}
      tint={tint}
      className={cn("flex flex-col", className)}
    >
      <CardBody className={cn("flex flex-1 flex-col", bodyClassName)}>
        {children}
      </CardBody>
    </Card>
  );
}
