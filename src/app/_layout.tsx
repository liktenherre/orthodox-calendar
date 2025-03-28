import Providers from "@/providers";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../global.css";
import { PortalHost } from "@rn-primitives/portal";
import { GermaniaOne_400Regular } from "expo-google-fonts-germania-one/400Regular";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useFonts as useGermaniaOneFonts } from "expo-google-fonts-germania-one/useFonts";

import { useEffect } from "react";
import {
  useFonts as useMontserratFonts,
  Montserrat_300Light,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_400Regular_Italic,
} from "@expo-google-fonts/montserrat";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  let [fontsLoaded] = useMontserratFonts({
    Montserrat_300Light,
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_400Regular_Italic,
  });
  let [germaniaOneFontsLoaded] = useGermaniaOneFonts({
    GermaniaOne_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded && germaniaOneFontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, germaniaOneFontsLoaded]);

  if (!fontsLoaded || !germaniaOneFontsLoaded) {
    return null;
  }
  return (
    <Providers>
      <SafeAreaProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="day-detail" options={{ presentation: "modal" }} />
          <Stack.Screen
            name="saint-of-day"
            options={{ presentation: "modal" }}
          />
        </Stack>
        <PortalHost />
      </SafeAreaProvider>
    </Providers>
  );
}
