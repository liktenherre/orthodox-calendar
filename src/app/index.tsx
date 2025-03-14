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
import { useThemeColors } from "@/utils/useThemeColors";

const TodayScreen = () => {
  const colors = useThemeColors();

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
    <ScrollView className="flex-1 bg-background">
      {/* Header section with gradient background */}
      <LinearGradient
        colors={[colors.primary, colors.accent]}
        className="pt-6 pb-8 px-4 rounded-b-3xl"
      >
        <View className="items-center">
          <Text className="text-primary-foreground text-lg font-semibold mb-1">
            Today is {formatDate(todayData)}
          </Text>
          <Text className="text-primary-foreground text-2xl font-bold mb-2">
            {todayData?.summary_title || getSaintOfDay(todayData)}
          </Text>
          <Text className="text-primary-foreground text-base opacity-80">
            {getFastingInfo(todayData)}
          </Text>
        </View>
      </LinearGradient>

      {/* Daily sections */}
      <View className="p-4">
        {/* Daily Reading Section */}
        {mainReading && (
          <View className="bg-muted rounded-xl p-4 mb-4 shadow-sm">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-xl font-bold text-foreground">
                Daily Reading
              </Text>
              <TouchableOpacity>
                <Ionicons
                  name="arrow-forward-circle-outline"
                  size={24}
                  color={colors.primary}
                />
              </TouchableOpacity>
            </View>
            {mainReading.passage && mainReading.passage.length > 0 ? (
              <>
                <Text className="text-foreground mb-2">
                  "{mainReading.passage[0].content}"
                  {mainReading.passage.length > 1 && "..."}
                </Text>
                <Text className="text-muted-foreground italic">
                  {mainReading.display}
                </Text>
              </>
            ) : (
              <>
                <Text className="text-foreground mb-2">
                  {mainReading.description || mainReading.display}
                </Text>
                <Text className="text-muted-foreground italic">
                  {mainReading.display}
                </Text>
              </>
            )}
          </View>
        )}

        {/* Saint of the Day Section */}
        <View className="bg-muted rounded-xl p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-xl font-bold text-foreground">
              Saint of the Day
            </Text>
            <TouchableOpacity>
              <Ionicons
                name="arrow-forward-circle-outline"
                size={24}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>

          {todayData?.saints && todayData.saints.length > 0 ? (
            <Text className="text-foreground">
              {getSaintOfDay(todayData)}
              {todayData.stories && todayData.stories.length > 0 ? (
                <Text className="text-muted-foreground">
                  {"\n\n"}Tap to read the full story.
                </Text>
              ) : null}
            </Text>
          ) : (
            <Text className="text-foreground">
              No saint information available for today.
            </Text>
          )}
        </View>

        {/* Fasting Guidelines Section */}
        <View className="bg-muted rounded-xl p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-xl font-bold text-foreground">
              Fasting Guidelines
            </Text>
            <TouchableOpacity>
              <Ionicons
                name="arrow-forward-circle-outline"
                size={24}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>
          <Text className="text-foreground">{getFastingInfo(todayData)}</Text>
        </View>

        {/* Prayer Section */}
        <View className="bg-muted rounded-xl p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-xl font-bold text-foreground">
              Daily Prayer
            </Text>
            <TouchableOpacity>
              <Ionicons
                name="arrow-forward-circle-outline"
                size={24}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>
          <TouchableOpacity className="bg-secondary p-3 rounded-lg flex-row items-center justify-center">
            <Ionicons
              name="play-circle-outline"
              size={20}
              color={colors.primary}
              style={{ marginRight: 8 }}
            />
            <Text className="text-primary font-medium">Morning Prayers</Text>
          </TouchableOpacity>
        </View>

        {/* Feast Information (if applicable) */}
        {todayData?.feasts && todayData.feasts.length > 0 && (
          <View className="bg-muted rounded-xl p-4 mb-4 shadow-sm">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-xl font-bold text-foreground">
                Feast Day
              </Text>
              <TouchableOpacity>
                <Ionicons
                  name="arrow-forward-circle-outline"
                  size={24}
                  color={colors.primary}
                />
              </TouchableOpacity>
            </View>
            <View>
              {todayData.feasts.map((feast, index) => (
                <Text key={index} className="text-foreground mb-1">
                  • {feast}
                </Text>
              ))}
              <Text className="text-muted-foreground mt-2 italic">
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
