"use client";

import { MessageSquarePlus } from "lucide-react";
import { FEEDBACK_SHEET_URL } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

interface FloatingFeedbackButtonProps {
  className?: string;
}

export function FloatingFeedbackButton({ className }: FloatingFeedbackButtonProps) {
  if (!FEEDBACK_SHEET_URL) return null;

  return (
    <a
      href={FEEDBACK_SHEET_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open UAT feedback sheet in a new tab"
      className={cn(
        "fixed z-40 inline-flex items-center gap-2 rounded-full border border-accent-container/20",
        "bg-accent-container px-4 py-2.5 text-sm font-medium text-accent-foreground",
        "shadow-[0_4px_20px_rgb(79_70_229/0.35)] transition-all duration-200",
        "hover:bg-accent-hover hover:shadow-[0_6px_24px_rgb(79_70_229/0.4)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))]",
        "md:bottom-6 md:right-6",
        className
      )}
    >
      <MessageSquarePlus className="h-4 w-4 shrink-0" aria-hidden />
      <span>Feedback</span>
    </a>
  );
}
