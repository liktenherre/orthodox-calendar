import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const ProfileScreen = () => {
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
    <ScrollView className="flex-1 bg-white">
      {/* Profile Header */}
      <LinearGradient
        colors={["#6366f1", "#8b5cf6"]}
        className="pt-10 pb-10 px-4 items-center"
      >
        <View className="bg-white rounded-full h-24 w-24 items-center justify-center mb-3">
          <Ionicons name="person" size={64} color="#6366f1" />
        </View>
        <Text className="text-white text-xl font-bold">John Orthodox</Text>
        <Text className="text-white opacity-80">Member since 2022</Text>
      </LinearGradient>

      {/* Calendar Settings */}
      <View className="p-4 border-b border-gray-200">
        <Text className="text-xl font-bold mb-4">Calendar Settings</Text>

        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text className="font-medium text-base">Julian Calendar</Text>
            <Text className="text-gray-600 text-sm">Use the Old Calendar</Text>
          </View>
          <Switch
            value={julianCalendar}
            onValueChange={setJulianCalendar}
            trackColor={{ false: "#d1d5db", true: "#818cf8" }}
            thumbColor={julianCalendar ? "#6366f1" : "#f4f3f4"}
          />
        </View>

        <TouchableOpacity className="flex-row justify-between items-center">
          <View>
            <Text className="font-medium text-base">Parish Jurisdiction</Text>
            <Text className="text-gray-600 text-sm">Greek Orthodox</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#6366f1" />
        </TouchableOpacity>
      </View>

      {/* Notification Settings */}
      <View className="p-4 border-b border-gray-200">
        <Text className="text-xl font-bold mb-4">Notification Settings</Text>

        <View className="flex-row justify-between items-center mb-4">
          <Text className="font-medium text-base">Daily Readings</Text>
          <Switch
            value={dailyNotifications}
            onValueChange={setDailyNotifications}
            trackColor={{ false: "#d1d5db", true: "#818cf8" }}
            thumbColor={dailyNotifications ? "#6366f1" : "#f4f3f4"}
          />
        </View>

        <View className="flex-row justify-between items-center mb-4">
          <Text className="font-medium text-base">Feast Day Reminders</Text>
          <Switch
            value={feastNotifications}
            onValueChange={setFeastNotifications}
            trackColor={{ false: "#d1d5db", true: "#818cf8" }}
            thumbColor={feastNotifications ? "#6366f1" : "#f4f3f4"}
          />
        </View>

        <View className="flex-row justify-between items-center">
          <Text className="font-medium text-base">Fasting Periods</Text>
          <Switch
            value={fastNotifications}
            onValueChange={setFastNotifications}
            trackColor={{ false: "#d1d5db", true: "#818cf8" }}
            thumbColor={fastNotifications ? "#6366f1" : "#f4f3f4"}
          />
        </View>
      </View>

      {/* Favorites */}
      <View className="p-4 border-b border-gray-200">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-xl font-bold">Favorite Saints</Text>
          <TouchableOpacity>
            <Ionicons name="add-circle-outline" size={20} color="#6366f1" />
          </TouchableOpacity>
        </View>

        {FAVORITE_SAINTS.map((saint, index) => (
          <View
            key={index}
            className="flex-row items-center py-2 border-b border-gray-100"
          >
            <Ionicons
              name="star"
              size={16}
              color="#f59e0b"
              style={{ marginRight: 10 }}
            />
            <Text>{saint}</Text>
          </View>
        ))}
      </View>

      {/* Other Options */}
      <View className="p-4">
        <TouchableOpacity className="flex-row items-center py-3">
          <Ionicons
            name="journal-outline"
            size={22}
            color="#6366f1"
            style={{ marginRight: 12 }}
          />
          <Text className="font-medium text-base">Spiritual Journal</Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center py-3">
          <Ionicons
            name="heart-outline"
            size={22}
            color="#6366f1"
            style={{ marginRight: 12 }}
          />
          <Text className="font-medium text-base">Prayer Requests</Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center py-3">
          <Ionicons
            name="settings-outline"
            size={22}
            color="#6366f1"
            style={{ marginRight: 12 }}
          />
          <Text className="font-medium text-base">App Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center py-3">
          <Ionicons
            name="help-circle-outline"
            size={22}
            color="#6366f1"
            style={{ marginRight: 12 }}
          />
          <Text className="font-medium text-base">Help & Support</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ProfileScreen;
