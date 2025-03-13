import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Placeholder data
const CURRENT_MONTH = "November";
const CURRENT_YEAR = "2023";

// Days of the week
const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Mock calendar data - would be fetched from API
const generateCalendarDays = () => {
  // This is just a placeholder - real implementation would use date calculations
  return Array.from({ length: 30 }, (_, i) => {
    // Randomly assign some days as feast days, fasting days, etc.
    const types = ["normal", "feast", "fast", "strict-fast"];
    const random = Math.floor(Math.random() * 4);
    return {
      day: i + 1,
      type: types[random],
      saint: random === 1 ? "St. Name" : null, // Only show saint on feast days
    };
  });
};

const getTypeColor = (type) => {
  switch (type) {
    case "feast":
      return "bg-blue-200 text-blue-800";
    case "fast":
      return "bg-purple-200 text-purple-800";
    case "strict-fast":
      return "bg-red-200 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const CalendarScreen = () => {
  const [calendarDays] = useState(generateCalendarDays());

  return (
    <View className="flex-1 bg-white">
      {/* Month selector */}
      <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
        <TouchableOpacity>
          <Ionicons name="chevron-back" size={24} color="#6366f1" />
        </TouchableOpacity>

        <Text className="text-xl font-bold text-center">
          {CURRENT_MONTH} {CURRENT_YEAR}
        </Text>

        <TouchableOpacity>
          <Ionicons name="chevron-forward" size={24} color="#6366f1" />
        </TouchableOpacity>
      </View>

      {/* Calendar header - days of week */}
      <View className="flex-row justify-between px-2 py-3 bg-gray-50">
        {DAYS_OF_WEEK.map((day) => (
          <Text
            key={day}
            className="flex-1 text-center font-medium text-gray-500"
          >
            {day}
          </Text>
        ))}
      </View>

      {/* Calendar grid */}
      <ScrollView className="flex-1 p-2">
        <View className="flex-row flex-wrap">
          {/* Placeholder for empty days - in a real app, this would be calculated */}
          <View className="w-[14.28%] aspect-square" />
          <View className="w-[14.28%] aspect-square" />

          {/* Calendar days */}
          {calendarDays.map((item) => (
            <TouchableOpacity
              key={item.day}
              className={`w-[14.28%] aspect-square p-1`}
            >
              <View
                className={`flex-1 items-center justify-center rounded-full ${getTypeColor(
                  item.type
                )}`}
              >
                <Text className="font-medium">{item.day}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Legend */}
        <View className="mt-6 p-4 bg-gray-50 rounded-lg mx-2">
          <Text className="font-bold mb-2">Legend:</Text>
          <View className="flex-row flex-wrap">
            <View className="flex-row items-center mr-4 mb-2">
              <View className="w-3 h-3 rounded-full bg-blue-200 mr-1" />
              <Text className="text-sm">Feast Day</Text>
            </View>
            <View className="flex-row items-center mr-4 mb-2">
              <View className="w-3 h-3 rounded-full bg-purple-200 mr-1" />
              <Text className="text-sm">Fast Day</Text>
            </View>
            <View className="flex-row items-center mr-4 mb-2">
              <View className="w-3 h-3 rounded-full bg-red-200 mr-1" />
              <Text className="text-sm">Strict Fast</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default CalendarScreen;
