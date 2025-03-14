import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useThemeColors } from "@/utils/useThemeColors";

const ProfileScreen = () => {
  const colors = useThemeColors();

  // Togglable settings state
  const [julianCalendar, setJulianCalendar] = useState(false);
  const [dailyNotifications, setDailyNotifications] = useState(true);
  const [feastNotifications, setFeastNotifications] = useState(true);
  const [fastNotifications, setFastNotifications] = useState(true);

  // Favorite saints (placeholder data)
  const FAVORITE_SAINTS = [
    "St. Nicholas the Wonderworker",
    "St. Elizabeth the New Martyr",
    "St. Seraphim of Sarov",
  ];

  return (
    <ScrollView className="flex-1 bg-background">
      {/* Profile Header */}
      <LinearGradient
        colors={[colors.primary, colors.accent]}
        className="pt-10 pb-10 px-4 items-center"
      >
        <View className="bg-background rounded-full h-24 w-24 items-center justify-center mb-3">
          <Ionicons name="person" size={64} color={colors.primary} />
        </View>
        <Text className="text-primary-foreground text-xl font-bold">
          John Orthodox
        </Text>
        <Text className="text-primary-foreground opacity-80">
          Member since 2022
        </Text>
      </LinearGradient>

      {/* Calendar Settings */}
      <View className="p-4 border-b border-border">
        <Text className="text-xl font-bold mb-4 text-foreground">
          Calendar Settings
        </Text>

        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text className="font-medium text-base text-foreground">
              Julian Calendar
            </Text>
            <Text className="text-muted-foreground text-sm">
              Use the Old Calendar
            </Text>
          </View>
          <Switch
            value={julianCalendar}
            onValueChange={setJulianCalendar}
            trackColor={{
              false: colors.muted,
              true: colors.accent,
            }}
            thumbColor={julianCalendar ? colors.primary : "#f4f3f4"}
          />
        </View>

        <TouchableOpacity className="flex-row justify-between items-center">
          <View>
            <Text className="font-medium text-base text-foreground">
              Parish Jurisdiction
            </Text>
            <Text className="text-muted-foreground text-sm">
              Greek Orthodox
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Notification Settings */}
      <View className="p-4 border-b border-border">
        <Text className="text-xl font-bold mb-4 text-foreground">
          Notification Settings
        </Text>

        <View className="flex-row justify-between items-center mb-4">
          <Text className="font-medium text-base text-foreground">
            Daily Readings
          </Text>
          <Switch
            value={dailyNotifications}
            onValueChange={setDailyNotifications}
            trackColor={{
              false: colors.muted,
              true: colors.accent,
            }}
            thumbColor={dailyNotifications ? colors.primary : "#f4f3f4"}
          />
        </View>

        <View className="flex-row justify-between items-center mb-4">
          <Text className="font-medium text-base text-foreground">
            Feast Day Reminders
          </Text>
          <Switch
            value={feastNotifications}
            onValueChange={setFeastNotifications}
            trackColor={{
              false: colors.muted,
              true: colors.accent,
            }}
            thumbColor={feastNotifications ? colors.primary : "#f4f3f4"}
          />
        </View>

        <View className="flex-row justify-between items-center">
          <Text className="font-medium text-base text-foreground">
            Fasting Periods
          </Text>
          <Switch
            value={fastNotifications}
            onValueChange={setFastNotifications}
            trackColor={{
              false: colors.muted,
              true: colors.accent,
            }}
            thumbColor={fastNotifications ? colors.primary : "#f4f3f4"}
          />
        </View>
      </View>

      {/* Favorites */}
      <View className="p-4 border-b border-border">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-xl font-bold text-foreground">
            Favorite Saints
          </Text>
          <TouchableOpacity>
            <Ionicons
              name="add-circle-outline"
              size={20}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        {FAVORITE_SAINTS.map((saint, index) => (
          <View
            key={index}
            className="flex-row items-center py-2 border-b border-border"
          >
            <Ionicons
              name="star"
              size={16}
              color={colors.byzantineGold}
              style={{ marginRight: 10 }}
            />
            <Text className="text-foreground">{saint}</Text>
          </View>
        ))}
      </View>

      {/* Other Options */}
      <View className="p-4">
        <TouchableOpacity className="flex-row items-center py-3">
          <Ionicons
            name="journal-outline"
            size={22}
            color={colors.primary}
            style={{ marginRight: 12 }}
          />
          <Text className="font-medium text-base text-foreground">
            Spiritual Journal
          </Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center py-3">
          <Ionicons
            name="heart-outline"
            size={22}
            color={colors.primary}
            style={{ marginRight: 12 }}
          />
          <Text className="font-medium text-base text-foreground">
            Prayer Requests
          </Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center py-3">
          <Ionicons
            name="settings-outline"
            size={22}
            color={colors.primary}
            style={{ marginRight: 12 }}
          />
          <Text className="font-medium text-base text-foreground">
            App Settings
          </Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center py-3">
          <Ionicons
            name="help-circle-outline"
            size={22}
            color={colors.primary}
            style={{ marginRight: 12 }}
          />
          <Text className="font-medium text-base text-foreground">
            Help & Support
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ProfileScreen;
