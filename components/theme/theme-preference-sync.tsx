"use client";

import { useEffect } from "react";
import { useTheme } from "@/contexts/theme-context";
import type { ThemeMode } from "@/lib/theme/constants";

interface ThemePreferenceSyncProps {
  preferredTheme?: ThemeMode | null;
}

export function ThemePreferenceSync({
  preferredTheme,
}: ThemePreferenceSyncProps) {
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme(preferredTheme === "dark" ? "dark" : "light");
  }, [preferredTheme, setTheme]);

  return null;
}
