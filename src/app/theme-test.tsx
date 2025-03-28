import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import ThemeTester from "@/components/ThemeTester";

export default function ThemeTestScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: "Theme Test",
          headerStyle: { backgroundColor: "#D56B3B" },
          headerTintColor: "#EEECE1",
        }}
      />
      <ThemeTester />
    </SafeAreaView>
  );
}
