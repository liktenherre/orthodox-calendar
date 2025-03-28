import Providers from "@/providers";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../global.css";
import { PortalHost } from "@rn-primitives/portal";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Providers>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="day-detail" options={{ presentation: "modal" }} />
          <Stack.Screen
            name="saint-of-day"
            options={{ presentation: "modal" }}
          />
        </Stack>
        <PortalHost />
      </Providers>
    </SafeAreaProvider>
  );
}
