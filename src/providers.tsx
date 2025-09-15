import { ConvexProvider, ConvexReactClient } from "convex/react";
import {
  DarkTheme,
  ThemeProvider as NavThemeProvider,
} from "@react-navigation/native";
import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

export const NAV_THEME = {
  light: {
    background: "hsl(0 0% 100%)",
    border: "hsl(240 5.9% 90%)",
    card: "hsl(0 0% 100%)",
    notification: "hsl(0 84.2% 60.2%)",
    primary: "hsl(240 5.9% 10%)",
    text: "hsl(240 5.9% 10%)",
  },
  dark: {
    background: "hsl(0 0% 0%)",
    border: "hsl(240 5% 15%)",
    card: "hsl(240 5% 5%)",
    notification: "hsl(0 70% 50%)",
    primary: "hsl(43 100% 50%)",
    text: "hsl(0 0% 100%)",
  },
};
const theme = DarkTheme;
theme.colors = NAV_THEME.dark;

const convex = new ConvexReactClient(
  process.env.EXPO_PUBLIC_CONVEX_URL as string,
);

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ConvexProvider client={convex}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <NavThemeProvider value={theme}>{children}</NavThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ConvexProvider>
  );
}

export default Providers;
