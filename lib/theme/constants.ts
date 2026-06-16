export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "lms-theme";

export const THEME_META_COLORS: Record<ThemeMode, string> = {
  light: "#4f46e5",
  dark: "#0a0a0f",
};
