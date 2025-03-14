import { useEffect, useCallback } from "react";
import {
  Platform,
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
} from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import "../global.css";
import Providers from "@/providers";
import { useThemeColors } from "@/utils/useThemeColors";

// Colors based on the Byzantine/Orthodox theme
const PRIMARY_COLOR = "#6366f1"; // A rich purple color

export default function RootLayout() {
  const colors = useThemeColors();
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const renderThemeToggle = useCallback(() => {
    return (
      <TouchableOpacity onPress={toggleColorScheme} style={{ marginRight: 15 }}>
        <Ionicons
          name={isDark ? "sunny-outline" : "moon-outline"}
          size={24}
          color={colors.primary}
        />
      </TouchableOpacity>
    );
  }, [isDark, toggleColorScheme, colors.primary]);

  return (
    <SafeAreaProvider>
      <Providers>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.mutedForeground,
            tabBarStyle: {
              borderTopWidth: 1,
              borderTopColor: colors.border,
              backgroundColor: colors.background,
              elevation: 0,
              paddingBottom: 8,
              paddingTop: 8,
            },
            headerStyle: {
              backgroundColor: colors.background,
              elevation: 0,
              shadowOpacity: 0,
              borderBottomWidth: 0,
            },
            headerTitleStyle: {
              fontFamily: "serif", // Byzantine-inspired font styling
              fontSize: 20,
              color: colors.foreground,
            },
            headerRight: renderThemeToggle,
          }}
        >
          <Tabs.Screen
            name="index" // This maps to src/app/index.tsx
            options={{
              title: "Today",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="today-outline" size={size} color={color} />
              ),
              headerTitle: "Orthodox Daily",
            }}
          />
          <Tabs.Screen
            name="calendar" // This will map to src/app/calendar.tsx
            options={{
              title: "Calendar",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="calendar-outline" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="prayer" // This will map to src/app/prayer.tsx
            options={{
              title: "Prayer",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="book-outline" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="community" // This will map to src/app/community.tsx
            options={{
              title: "Community",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="people-outline" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="profile" // This will map to src/app/profile.tsx
            options={{
              title: "Profile",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="person-outline" size={size} color={color} />
              ),
            }}
          />
        </Tabs>
      </Providers>
    </SafeAreaProvider>
  );
}
