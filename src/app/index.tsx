import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { trpc } from "@/utils/trpc";
import { format } from "date-fns";
import { DaySchema } from "@/types/orthocal-api";

const TodayScreen = () => {
  // Default to gregorian calendar, can be changed in settings
  const [calendarType, setCalendarType] = useState<"gregorian" | "julian">(
    "gregorian"
  );

  // Fetch today's data from the Orthocal API via tRPC using suspense
  const [todayData, { refetch }] = trpc.getTodayCalendar.useSuspenseQuery({
    calendar: calendarType,
  });

  useFocusEffect(
    React.useCallback(() => {
      // Refetch data when screen comes into focus
      refetch();
    }, [refetch])
  );

  // Format date for display
  const formatDate = (data?: DaySchema) => {
    if (!data) return "";

    const date = new Date(data.year, data.month - 1, data.day);
    return format(date, "MMMM do, yyyy");
  };

  // Get saint of the day information
  const getSaintOfDay = (data?: DaySchema) => {
    if (!data || !data.saints || data.saints.length === 0) {
      return "No saint information available";
    }

    // Use the first saint as the main display
    return data.saints[0];
  };

  // Get fasting information
  const getFastingInfo = (data?: DaySchema) => {
    if (!data) return "No fasting information available";

    if (data.fast_exception && data.fast_exception_desc) {
      return `${data.fast_level_desc} (${data.fast_exception_desc})`;
    }

    return data.fast_level_desc || "No fasting information available";
  };

  // Get the first scripture reading
  const getMainReading = (data?: DaySchema) => {
    if (!data || !data.readings || data.readings.length === 0) {
      return null;
    }

    // Find a reading from the Liturgy if possible (typically Gospel or Epistle)
    const liturgyReading = data.readings.find(
      (r) =>
        r.source.includes("Liturgy") &&
        (r.book === "Gospel" || r.book === "Epistle")
    );

    return liturgyReading || data.readings[0];
  };

  // Get all saints for the day
  const getAllSaints = (data?: DaySchema) => {
    if (!data || !data.saints || data.saints.length === 0) {
      return [];
    }

    return data.saints;
  };

  const mainReading = getMainReading(todayData);
  const allSaints = getAllSaints(todayData);

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header section with gradient background */}
      <LinearGradient
        colors={["#6366f1", "#8b5cf6"]}
        className="pt-6 pb-8 px-4 rounded-b-3xl"
      >
        <View className="items-center">
          <Text className="text-white text-lg font-semibold mb-1">
            Today is {formatDate(todayData)}
          </Text>
          <Text className="text-white text-2xl font-bold mb-2">
            {todayData?.summary_title || getSaintOfDay(todayData)}
          </Text>
          <Text className="text-white text-base opacity-80">
            {getFastingInfo(todayData)}
          </Text>
        </View>
      </LinearGradient>

      {/* Daily sections */}
      <View className="p-4">
        {/* Daily Reading Section */}
        {mainReading && (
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
            {mainReading.passage && mainReading.passage.length > 0 ? (
              <>
                <Text className="text-gray-700 mb-2">
                  "{mainReading.passage[0].content}"
                  {mainReading.passage.length > 1 && "..."}
                </Text>
                <Text className="text-gray-500 italic">
                  {mainReading.display}
                </Text>
              </>
            ) : (
              <>
                <Text className="text-gray-700 mb-2">
                  {mainReading.description || mainReading.display}
                </Text>
                <Text className="text-gray-500 italic">
                  {mainReading.display}
                </Text>
              </>
            )}
          </View>
        )}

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

          {todayData?.saints && todayData.saints.length > 0 ? (
            <Text className="text-gray-700">
              {getSaintOfDay(todayData)}
              {todayData.stories && todayData.stories.length > 0 ? (
                <Text className="text-gray-600">
                  {"\n\n"}Tap to read the full story.
                </Text>
              ) : null}
            </Text>
          ) : (
            <Text className="text-gray-700">
              No saint information available for today.
            </Text>
          )}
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
          <Text className="text-gray-700">{getFastingInfo(todayData)}</Text>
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

        {/* Feast Information (if applicable) */}
        {todayData?.feasts && todayData.feasts.length > 0 && (
          <View className="bg-gray-50 rounded-xl p-4 mb-4 shadow-sm">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-xl font-bold">Feast Day</Text>
              <TouchableOpacity>
                <Ionicons
                  name="arrow-forward-circle-outline"
                  size={24}
                  color="#6366f1"
                />
              </TouchableOpacity>
            </View>
            <View>
              {todayData.feasts.map((feast, index) => (
                <Text key={index} className="text-gray-700 mb-1">
                  • {feast}
                </Text>
              ))}
              <Text className="text-gray-500 mt-2 italic">
                Feast Level: {todayData.feast_level_description}
              </Text>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default TodayScreen;
