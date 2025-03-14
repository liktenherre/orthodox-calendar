/**
 * Theme colors for Orthodox Daily App
 * These are used for components that need direct color values instead of className styling
 */

export const colors = {
  // Main theme colors
  primary: "#6366f1", // Indigo 500
  accent: "#8b5cf6", // Purple 500
  background: "#ffffff",
  foreground: "#252638",
  secondary: "#eef2ff",
  secondaryForeground: "#252638",
  muted: "#f8f9fc",
  mutedForeground: "#6b7280",
  border: "#e5e7eb",
  destructive: "#ef4444",
  destructiveForeground: "#fafafa",

  // Special calendar colors
  calendarFeast: "#dbeafe", // Light blue
  calendarMajorFeast: "#fee2e2", // Light red
  calendarFast: "#f3e8ff", // Light purple
  calendarStrictFast: "#fef2f2", // Lighter red
  byzantineGold: "#f59e0b", // Amber 500
};

export const darkColors = {
  // Main theme colors in dark mode
  primary: "#6366f1", // Keep primary consistent
  accent: "#8b5cf6", // Keep accent consistent
  background: "#252638",
  foreground: "#f8f9fc",
  secondary: "#374151",
  secondaryForeground: "#f8f9fc",
  muted: "#374151",
  mutedForeground: "#9ca3af",
  border: "#374151",
  destructive: "#ef4444",
  destructiveForeground: "#fafafa",

  // Calendar colors in dark mode
  calendarFeast: "#1e3a8a", // Darker blue
  calendarMajorFeast: "#7f1d1d", // Darker red
  calendarFast: "#5b21b6", // Darker purple
  calendarStrictFast: "#991b1b", // Darker red
  byzantineGold: "#b45309", // Darker amber
};

/**
 * Utility function to get theme colors based on the current color scheme
 * @param isDark Whether the current theme is dark mode
 * @returns The appropriate color palette
 */
export function getThemeColors(isDark: boolean) {
  return isDark ? darkColors : colors;
}
