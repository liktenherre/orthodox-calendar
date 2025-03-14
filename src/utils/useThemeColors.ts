import { useColorScheme } from "nativewind";
import { colors, darkColors } from "./colors";

/**
 * Hook that returns the appropriate color palette based on the current color scheme
 * @returns The current theme's color palette
 */
export function useThemeColors() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  return isDark ? darkColors : colors;
}
