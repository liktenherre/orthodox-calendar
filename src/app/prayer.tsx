import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

// Placeholder prayer data
const PRAYER_GOALS = [
  { id: 1, name: "Morning Prayers", goal: "Daily", streak: 5, completed: true },
  {
    id: 2,
    name: "Evening Prayers",
    goal: "Daily",
    streak: 3,
    completed: false,
  },
  { id: 3, name: "Jesus Prayer", goal: "100/day", streak: 7, completed: true },
  { id: 4, name: "Akathist", goal: "Weekly", streak: 2, completed: false },
];

// Sample prayers
const QUICK_PRAYERS = [
  { id: 1, title: "Lord's Prayer", duration: "1 min" },
  { id: 2, title: "Trisagion Prayers", duration: "2 min" },
  { id: 3, title: "Prayer Before Meals", duration: "30 sec" },
  { id: 4, title: "Prayer to the Theotokos", duration: "1 min" },
];

const PrayerScreen = () => {
  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <LinearGradient
        colors={["#6366f1", "#8b5cf6"]}
        className="pt-6 pb-8 px-4 rounded-b-3xl mb-4"
      >
        <View className="items-center">
          <Text className="text-white text-lg font-semibold mb-1">
            Prayer Tracker
          </Text>
          <Text className="text-white text-3xl font-bold mb-2">5</Text>
          <Text className="text-white text-base opacity-80">Day streak</Text>
        </View>
      </LinearGradient>

      {/* Prayer Goals Section */}
      <View className="px-4 mb-6">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-xl font-bold">Prayer Goals</Text>
          <TouchableOpacity>
            <View className="flex-row items-center">
              <Text className="text-indigo-600 mr-1">Add New</Text>
              <Ionicons name="add-circle-outline" size={20} color="#6366f1" />
            </View>
          </TouchableOpacity>
        </View>

        {PRAYER_GOALS.map((prayer) => (
          <TouchableOpacity key={prayer.id} className="mb-3">
            <View className="bg-gray-50 p-3 rounded-xl flex-row justify-between items-center">
              <View>
                <Text className="font-semibold text-base">{prayer.name}</Text>
                <Text className="text-gray-500 text-sm">
                  Goal: {prayer.goal}
                </Text>
              </View>
              <View className="flex-row items-center">
                <View className="mr-3">
                  <Text className="text-gray-500 text-xs">Streak</Text>
                  <Text className="font-bold text-center">{prayer.streak}</Text>
                </View>
                <TouchableOpacity>
                  {prayer.completed ? (
                    <View className="bg-green-100 p-2 rounded-full">
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="green"
                      />
                    </View>
                  ) : (
                    <View className="bg-gray-200 p-2 rounded-full">
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={24}
                        color="#6366f1"
                      />
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick Prayers Section */}
      <View className="px-4 mb-6">
        <Text className="text-xl font-bold mb-4">Quick Prayers</Text>
        <View className="flex-row flex-wrap">
          {QUICK_PRAYERS.map((prayer) => (
            <TouchableOpacity
              key={prayer.id}
              className="bg-indigo-50 rounded-xl p-3 mr-2 mb-2 w-[48%]"
            >
              <View className="flex-row justify-between items-center">
                <Text className="font-medium">{prayer.title}</Text>
                <Ionicons
                  name="play-circle-outline"
                  size={20}
                  color="#6366f1"
                />
              </View>
              <Text className="text-gray-500 text-xs mt-1">
                {prayer.duration}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Prayer Timer */}
      <View className="px-4 mb-6">
        <Text className="text-xl font-bold mb-4">Prayer Timer</Text>
        <TouchableOpacity className="bg-indigo-600 p-4 rounded-xl items-center">
          <Ionicons name="timer-outline" size={32} color="white" />
          <Text className="text-white font-bold mt-2">Start Timer</Text>
          <Text className="text-indigo-200 text-xs mt-1">
            Track your prayer time
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default PrayerScreen;
