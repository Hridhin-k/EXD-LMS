"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string = string> {
  label?: string;
  placeholder?: string;
  value?: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export function Select<T extends string = string>({
  label,
  placeholder = "Select an option",
  value,
  options,
  onChange,
  disabled,
  error,
  className,
}: SelectProps<T>) {
  const selected = options.find((o) => o.value === value);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && (
        <span className="text-sm font-medium text-foreground">{label}</span>
      )}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          disabled={disabled}
          className={cn(
            "form-field-surface flex h-9 w-full items-center justify-between rounded-md border border-border px-3 text-sm transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-ring/40 data-[state=open]:border-accent-container data-[state=open]:ring-ring/40",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60",
            error && "border-error/50",
            !selected && "text-muted-foreground"
          )}
        >
          <span className="truncate">{selected?.label ?? placeholder}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="z-50 min-w-[var(--radix-dropdown-menu-trigger-width)] overflow-hidden rounded-md border border-border bg-surface-elevated p-1 shadow-elevated"
            sideOffset={6}
            align="start"
          >
            {options.map((option) => (
              <DropdownMenu.Item
                key={option.value}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-sm px-3 py-2 text-sm text-foreground outline-none transition-colors",
                  "data-[highlighted]:bg-accent-muted/60"
                )}
                onSelect={() => onChange(option.value)}
              >
                {option.label}
                {value === option.value && (
                  <Check className="h-4 w-4 text-accent-container" />
                )}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {error && <p className="text-sm text-error">{error}</p>}
    </div>
  );
}
