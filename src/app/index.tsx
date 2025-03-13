import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

// Placeholder data - we'll connect this to the real API later
const SAINT_OF_DAY = "St. Elizabeth the New Martyr";
const DATE_INFO = "November 17th";
const FASTING_INFO = "Today is a fast-free day";

const TodayScreen = () => {
  // This would eventually fetch data from the Orthocal API
  const fetchDailyData = () => {
    // placeholder for API call
    console.log("Fetching daily data...");
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchDailyData();
    }, [])
  );

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header section with gradient background */}
      <LinearGradient
        colors={["#6366f1", "#8b5cf6"]}
        className="pt-6 pb-8 px-4 rounded-b-3xl"
      >
        <View className="items-center">
          <Text className="text-white text-lg font-semibold mb-1">
            Today is {DATE_INFO}
          </Text>
          <Text className="text-white text-2xl font-bold mb-2">
            {SAINT_OF_DAY}
          </Text>
          <Text className="text-white text-base opacity-80">
            {FASTING_INFO}
          </Text>
        </View>
      </LinearGradient>

      {/* Daily sections */}
      <View className="p-4">
        {/* Daily Reading Section */}
        <View className="bg-gray-50 rounded-xl p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-xl font-bold">Daily Reading</Text>
            <TouchableOpacity>
              <Ionicons
                name="arrow-forward-circle-outline"
                size={24}
                color="#6366f1"
              />
            </TouchableOpacity>
          </View>
          <Text className="text-gray-700 mb-2">
            "Behold, I send My messenger before Your face, Who will prepare Your
            way before You."
          </Text>
          <Text className="text-gray-500 italic">Mark 1:2</Text>
        </View>

        {/* Saint of the Day Section */}
        <View className="bg-gray-50 rounded-xl p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-xl font-bold">Saint of the Day</Text>
            <TouchableOpacity>
              <Ionicons
                name="arrow-forward-circle-outline"
                size={24}
                color="#6366f1"
              />
            </TouchableOpacity>
          </View>
          <Text className="text-gray-700">
            St. Elizabeth the New Martyr was a German princess who married into
            the Russian royal family. After her husband was assassinated, she
            became a nun and founded a convent dedicated to mercy and service.
          </Text>
        </View>

        {/* Fasting Guidelines Section */}
        <View className="bg-gray-50 rounded-xl p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-xl font-bold">Fasting Guidelines</Text>
            <TouchableOpacity>
              <Ionicons
                name="arrow-forward-circle-outline"
                size={24}
                color="#6366f1"
              />
            </TouchableOpacity>
          </View>
          <Text className="text-gray-700">
            Today is a fast-free day. All foods are permitted.
          </Text>
        </View>

        {/* Prayer Section */}
        <View className="bg-gray-50 rounded-xl p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-xl font-bold">Daily Prayer</Text>
            <TouchableOpacity>
              <Ionicons
                name="arrow-forward-circle-outline"
                size={24}
                color="#6366f1"
              />
            </TouchableOpacity>
          </View>
          <TouchableOpacity className="bg-indigo-100 p-3 rounded-lg flex-row items-center justify-center">
            <Ionicons
              name="play-circle-outline"
              size={20}
              color="#6366f1"
              style={{ marginRight: 8 }}
            />
            <Text className="text-indigo-700 font-medium">Morning Prayers</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default TodayScreen;
