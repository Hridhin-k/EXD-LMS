import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils/cn";

const variants = {
  primary:
    "bg-accent text-accent-foreground shadow-[0_4px_14px_rgb(53_37_205/0.28)] hover:brightness-105 active:brightness-95",
  secondary:
    "bg-surface-elevated text-foreground border border-border shadow-micro hover:bg-surface-muted active:bg-border-subtle",
  ghost:
    "text-muted hover:bg-surface-muted hover:text-foreground active:bg-surface-muted/80",
  danger:
    "bg-error text-white shadow-[0_4px_14px_rgb(186_26_26/0.22)] hover:brightness-105 active:brightness-95",
} as const;

const sizes = {
  sm: "h-8 px-3 text-sm rounded-md",
  md: "h-9 px-4 text-sm rounded-md",
  lg: "h-10 px-5 text-sm rounded-md",
} as const;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild = false,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
