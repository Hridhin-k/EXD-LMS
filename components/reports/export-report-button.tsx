"use client";

import { useState, useTransition } from "react";
import { Download } from "lucide-react";
import { generateAttendanceReport } from "@/lib/actions/reports";
import { Button } from "@/components/ui/button";

interface ExportReportButtonProps {
  label?: string;
  variant?: "primary" | "secondary" | "ghost";
}

export function ExportReportButton({
  label = "Export Report",
  variant = "secondary",
}: ExportReportButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleExport() {
    setError(null);
    startTransition(async () => {
      const result = await generateAttendanceReport();
      if (result.error || !result.csv) {
        setError(result.error ?? "Failed to generate report.");
        return;
      }

      const blob = new Blob([result.csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.filename ?? "attendance-report.csv";
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Button variant={variant} size="sm" onClick={handleExport} disabled={isPending}>
        <Download className="h-4 w-4" />
        {isPending ? "Generating…" : label}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
