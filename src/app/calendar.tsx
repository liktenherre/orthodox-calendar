import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { trpc } from "@/utils/trpc";
import { useFocusEffect } from "@react-navigation/native";
import {
  format,
  getYear,
  getMonth,
  getDaysInMonth,
  startOfMonth,
  getDay,
  addMonths,
  subMonths,
} from "date-fns";
import { DaySchemaLite } from "@/types/orthocal-api";
import DayDetailView from "@/components/DayDetailView";
import { useThemeColors } from "@/utils/useThemeColors";

// Days of the week, starting with Monday (to match Orthodox calendar tradition)
const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Get day type based on feast level and fasting info
const getDayType = (day: DaySchemaLite) => {
  // Determine the type of day (feast, fast, normal, etc.)
  if (day.feast_level >= 6) {
    return "major-feast"; // Major feast day
  } else if (day.feast_level >= 4) {
    return "feast"; // Regular feast day
  } else if (day.fast_level >= 4) {
    return "strict-fast"; // Strict fast day
  } else if (day.fast_level >= 1) {
    return "fast"; // Regular fast day
  } else {
    return "normal"; // Regular day
  }
};

const CalendarScreen = () => {
  const colors = useThemeColors();

  // Default to gregorian calendar, can be changed in settings
  const [calendarType, setCalendarType] = useState<"gregorian" | "julian">(
    "gregorian"
  );

  // Current date state
  const [currentDate, setCurrentDate] = useState(new Date());
  const currentYear = getYear(currentDate);
  const currentMonth = getMonth(currentDate) + 1; // API uses 1-12 for months

  // Selected day state for showing detail view
  const [selectedDay, setSelectedDay] = useState<{
    year: number;
    month: number;
    day: number;
    isVisible: boolean;
  }>({
    year: 0,
    month: 0,
    day: 0,
    isVisible: false,
  });

  // Get color for day type
  const getTypeColor = (type: string) => {
    switch (type) {
      case "major-feast":
        return {
          bgColor: colors.calendarMajorFeast,
          textColor: colors.foreground,
        };
      case "feast":
        return { bgColor: colors.calendarFeast, textColor: colors.foreground };
      case "fast":
        return { bgColor: colors.calendarFast, textColor: colors.foreground };
      case "strict-fast":
        return {
          bgColor: colors.calendarStrictFast,
          textColor: colors.foreground,
        };
      default:
        return { bgColor: colors.muted, textColor: colors.foreground };
    }
  };

  // Fetch monthly calendar data
  const {
    data: monthData,
    isLoading,
    isError,
    error,
    refetch,
  } = trpc.getCalendarMonth.useQuery({
    calendar: calendarType,
    year: currentYear,
    month: currentMonth,
  });

  useFocusEffect(
    React.useCallback(() => {
      // Refetch data when screen comes into focus
      refetch();
    }, [refetch])
  );

  // Function to navigate to previous month
  const goToPreviousMonth = () => {
    setCurrentDate((prevDate) => subMonths(prevDate, 1));
  };

  // Function to navigate to next month
  const goToNextMonth = () => {
    setCurrentDate((prevDate) => addMonths(prevDate, 1));
  };

  // Function to show day detail view
  const showDayDetail = (day: number) => {
    setSelectedDay({
      year: currentYear,
      month: currentMonth,
      day: day,
      isVisible: true,
    });
  };

  // Function to close day detail view
  const closeDayDetail = () => {
    setSelectedDay((prev) => ({ ...prev, isVisible: false }));
  };

  // Calculate calendar grid layout - days of current month with proper offset for first day
  const calendarGrid = useMemo(() => {
    if (!monthData) return [];

    const firstDayOfMonth = startOfMonth(currentDate);
    // getDay() returns 0 for Sunday, 1 for Monday, etc.
    // We need to adjust for our calendar which starts with Monday
    let startOffset = getDay(firstDayOfMonth) - 1;
    if (startOffset < 0) startOffset = 6; // If it's Sunday (0), set to 6 for our Monday-based week

    // Create array with empty cells for offset
    const grid = Array(startOffset).fill(null);

    // Sort days by day number for proper display
    const sortedDays = [...monthData].sort((a, b) => a.day - b.day);

    // Add the actual days
    grid.push(...sortedDays);

    return grid;
  }, [monthData, currentDate]);

  // Handle loading state
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-background">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="mt-2 text-muted-foreground">Loading calendar...</Text>
      </View>
    );
  }

  // Handle error state
  if (isError) {
    return (
      <View className="flex-1 justify-center items-center bg-background p-4">
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={colors.destructive}
        />
        <Text className="mt-2 text-destructive font-bold text-lg">
          Error loading calendar
        </Text>
        <Text className="mt-1 text-muted-foreground text-center">
          {error?.message || "Something went wrong. Please try again."}
        </Text>
        <TouchableOpacity
          className="mt-4 bg-primary px-6 py-2 rounded-lg"
          onPress={() => refetch()}
        >
          <Text className="text-primary-foreground font-medium">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {/* Month selector */}
      <View className="flex-row justify-between items-center p-4 border-b border-border">
        <TouchableOpacity onPress={goToPreviousMonth}>
          <Ionicons name="chevron-back" size={24} color={colors.primary} />
        </TouchableOpacity>

        <Text className="text-xl font-bold text-center text-foreground">
          {format(currentDate, "MMMM yyyy")}
        </Text>

        <TouchableOpacity onPress={goToNextMonth}>
          <Ionicons name="chevron-forward" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Calendar header - days of week */}
      <View className="flex-row justify-between px-2 py-3 bg-muted">
        {DAYS_OF_WEEK.map((day) => (
          <Text
            key={day}
            className="flex-1 text-center font-medium text-muted-foreground"
          >
            {day}
          </Text>
        ))}
      </View>

      {/* Calendar grid */}
      <ScrollView
        className="flex-1 p-2"
        style={{ backgroundColor: colors.background }}
      >
        <View className="flex-row flex-wrap">
          {/* Calendar days */}
          {calendarGrid.map((item, index) => (
            <View key={index} className="w-[14.28%] aspect-square p-1">
              {item ? (
                <TouchableOpacity
                  className="flex-1"
                  onPress={() => showDayDetail(item.day)}
                >
                  <View
                    style={{
                      flex: 1,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 100,
                      backgroundColor: getTypeColor(getDayType(item)).bgColor,
                    }}
                  >
                    <Text
                      style={{
                        color: getTypeColor(getDayType(item)).textColor,
                        fontWeight: "500",
                      }}
                    >
                      {item.day}
                    </Text>
                    {item.feast_level >= 4 && (
                      <View className="absolute top-0 right-0">
                        <View
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: colors.byzantineGold,
                          }}
                        />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ) : (
                // Empty day cell
                <View className="flex-1" />
              )}
            </View>
          ))}
        </View>

        {/* Legend */}
        <View className="mt-6 p-4 bg-muted rounded-lg mx-2">
          <Text className="font-bold mb-2 text-foreground">Legend:</Text>
          <View className="flex-row flex-wrap">
            <View className="flex-row items-center mr-4 mb-2">
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: colors.calendarMajorFeast,
                  marginRight: 4,
                }}
              />
              <Text className="text-sm text-foreground">Major Feast</Text>
            </View>
            <View className="flex-row items-center mr-4 mb-2">
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: colors.calendarFeast,
                  marginRight: 4,
                }}
              />
              <Text className="text-sm text-foreground">Feast Day</Text>
            </View>
            <View className="flex-row items-center mr-4 mb-2">
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: colors.calendarFast,
                  marginRight: 4,
                }}
              />
              <Text className="text-sm text-foreground">Fast Day</Text>
            </View>
            <View className="flex-row items-center mr-4 mb-2">
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: colors.calendarStrictFast,
                  marginRight: 4,
                }}
              />
              <Text className="text-sm text-foreground">Strict Fast</Text>
            </View>
          </View>
        </View>

        {/* Important feast days this month */}
        {monthData && monthData.length > 0 && (
          <View className="mt-4 p-4 bg-secondary rounded-lg mx-2">
            <Text className="font-bold mb-2 text-foreground">
              Feast Days This Month:
            </Text>
            {monthData
              .filter((day) => day.feast_level >= 4)
              .map((day, index) => (
                <TouchableOpacity
                  key={index}
                  className="mb-2"
                  onPress={() => showDayDetail(day.day)}
                >
                  <Text className="font-medium text-foreground">
                    {day.day}: {day.summary_title || day.feasts[0]}
                  </Text>
                  <Text className="text-muted-foreground text-xs">
                    {day.feast_level_description}
                  </Text>
                </TouchableOpacity>
              ))}
          </View>
        )}
      </ScrollView>

      {/* Day detail modal */}
      <DayDetailView
        isVisible={selectedDay.isVisible}
        onClose={closeDayDetail}
        calendar={calendarType}
        year={selectedDay.year}
        month={selectedDay.month}
        day={selectedDay.day}
      />
    </View>
  );
};

export default CalendarScreen;
