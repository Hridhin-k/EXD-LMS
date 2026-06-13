"use client";

import { useState, useTransition } from "react";
import { Download } from "lucide-react";
import { generateAttendanceReport } from "@/lib/actions/reports";
import { toast } from "@/lib/utils/toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface ExportReportButtonProps {
  label?: string;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function ExportReportButton({
  label = "Export Report",
  variant = "secondary",
  className,
  size = "sm",
}: ExportReportButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleExport() {
    setError(null);
    startTransition(async () => {
      const result = await generateAttendanceReport();
      if (result.error || !result.csv) {
        const message = result.error ?? "Failed to generate report.";
        setError(message);
        toast.error("Export failed", message);
        return;
      }

      const blob = new Blob([result.csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.filename ?? "attendance-report.csv";
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Report downloaded");
    });
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Button
        variant={variant}
        size={size}
        onClick={handleExport}
        disabled={isPending}
        className={cn(className?.includes("w-full") && "w-full")}
      >
        <Download className="h-4 w-4" />
        {isPending ? "Generating…" : label}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
