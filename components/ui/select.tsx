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
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <span className="text-sm font-medium text-stone-700">{label}</span>
      )}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          disabled={disabled}
          className={cn(
            "flex h-10 w-full items-center justify-between rounded-xl border border-stone-200 bg-white px-3.5 text-sm shadow-sm transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-stone-200 data-[state=open]:border-stone-400",
            "disabled:cursor-not-allowed disabled:bg-stone-50 disabled:opacity-60",
            error && "border-red-300",
            !selected && "text-stone-400"
          )}
        >
          <span className="truncate">{selected?.label ?? placeholder}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-stone-400" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="z-50 min-w-[var(--radix-dropdown-menu-trigger-width)] overflow-hidden rounded-xl border border-stone-200 bg-white p-1 shadow-lg"
            sideOffset={4}
            align="start"
          >
            {options.map((option) => (
              <DropdownMenu.Item
                key={option.value}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm text-stone-700 outline-none",
                  "data-[highlighted]:bg-stone-100"
                )}
                onSelect={() => onChange(option.value)}
              >
                {option.label}
                {value === option.value && (
                  <Check className="h-4 w-4 text-stone-900" />
                )}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
