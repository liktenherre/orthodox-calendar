import React, { useState, useMemo } from "react";
import { View, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useQuery, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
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
  isSameDay,
  parseISO,
} from "date-fns";
import { DaySchemaLite } from "@/types/orthocal-api";
import { useThemeColors } from "@/utils/useThemeColors";
import ScreenLayout from "@/components/ScreenLayout";
import { Card, CardContent } from "@/components/ui/card";
import { H2, P, Small } from "@/components/ui/typography";
import { router } from "expo-router";
import { Pressable } from "react-native";

// Days of the week, starting with Monday (to match Orthodox calendar tradition)
const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Get day type based on feast level and fasting info
const getDayType = (day: DaySchemaLite) => {
  if (day.feast_level >= 6) return "major-feast";
  if (day.feast_level >= 4) return "feast";
  if (day.fast_level >= 4) return "strict-fast";
  if (day.fast_level >= 1) return "fast";
  return "normal";
};

const CalendarScreen = () => {
  const colors = useThemeColors();

  // Default to gregorian calendar, can be changed in settings
  const [calendarType, setCalendarType] = useState<"gregorian" | "julian">(
    "gregorian",
  );

  // Current date state
  const [currentDate, setCurrentDate] = useState(new Date());
  const currentYear = getYear(currentDate);
  const currentMonth = getMonth(currentDate) + 1; // API uses 1-12 for months

  // Action for fetching external calendar data
  const getCalendarMonth = useAction(api.orthocalApi.getCalendarMonth);
  const [monthData, setMonthData] = useState<DaySchemaLite[] | null>(null);

  // Fetch monthly calendar data when parameters change
  React.useEffect(() => {
    const fetchMonthData = async () => {
      try {
        const data = await getCalendarMonth({
          calendar: calendarType,
          year: currentYear,
          month: currentMonth,
        });
        setMonthData(data);
      } catch (error) {
        console.error("Error fetching calendar month data:", error);
      }
    };

    fetchMonthData();
  }, [calendarType, currentYear, currentMonth, getCalendarMonth]);

  // Fetch prayer records for the current month
  const prayerRecords = useQuery(api.prayer.getPrayerRecords, {
    year: currentYear,
    month: currentMonth,
  });

  useFocusEffect(
    React.useCallback(() => {
      // Refetch calendar data when screen comes into focus
      const fetchMonthData = async () => {
        try {
          const data = await getCalendarMonth({
            calendar: calendarType,
            year: currentYear,
            month: currentMonth,
          });
          setMonthData(data);
        } catch (error) {
          console.error("Error fetching calendar month data:", error);
        }
      };
      fetchMonthData();
    }, [calendarType, currentYear, currentMonth, getCalendarMonth]),
  );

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

  // Calculate calendar grid layout
  const calendarGrid = useMemo(() => {
    if (!monthData) return [];

    const firstDayOfMonth = startOfMonth(currentDate);
    let startOffset = getDay(firstDayOfMonth) - 1;
    if (startOffset < 0) startOffset = 6;

    const grid = Array(startOffset).fill(null);
    const sortedDays = [...monthData].sort((a, b) => a.day - b.day);
    grid.push(...sortedDays);

    return grid;
  }, [monthData, currentDate]);

  // Check if a day had prayers completed
  const hasPrayerActivity = (day: number) => {
    if (!prayerRecords) return false;

    const dateString = `${currentYear}-${String(currentMonth).padStart(
      2,
      "0",
    )}-${String(day).padStart(2, "0")}`;
    return !!prayerRecords[dateString];
  };

  // Get prayer time for a specific day
  const getPrayerTime = (day: number) => {
    if (!prayerRecords) return 0;

    const dateString = `${currentYear}-${String(currentMonth).padStart(
      2,
      "0",
    )}-${String(day).padStart(2, "0")}`;
    const record = prayerRecords[dateString];
    return record ? record.totalPrayerTime : 0;
  };

  // Navigation functions
  const goToPreviousMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  // Show day detail modal
  const showDayDetail = (day: number) => {
    // Validate year is not less than 1583 (minimum allowed)
    const year = currentYear < 1583 ? 1583 : currentYear;

    router.push({
      pathname: "/day-detail",
      params: {
        calendar: calendarType,
        year: year.toString(),
        month: currentMonth.toString(),
        day: day.toString(),
      },
    });
  };

  return (
    <ScreenLayout>
      {/* Fixed Header */}
      <View className="bg-background">
        {/* Month selector */}
        <View className="flex-row justify-between items-center p-4 border-b border-border">
          <Pressable
            onPress={goToPreviousMonth}
            className="p-2 rounded-full active:scale-95 active:bg-muted"
          >
            <Ionicons name="chevron-back" size={24} color={colors.primary} />
          </Pressable>

          <H2 className="text-xl font-bold">
            {format(currentDate, "MMMM yyyy")}
          </H2>

          <Pressable
            onPress={goToNextMonth}
            className="p-2 rounded-full active:scale-95 active:bg-muted"
          >
            <Ionicons name="chevron-forward" size={24} color={colors.primary} />
          </Pressable>
        </View>

        {/* Calendar header - days of week */}
        <View className="flex-row justify-between px-2 py-3 bg-muted">
          {DAYS_OF_WEEK.map((day) => (
            <Small
              key={day}
              className="flex-1 text-center font-medium text-muted-foreground"
            >
              {day}
            </Small>
          ))}
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView className="flex-1 bg-background">
        {/* Calendar grid */}
        <View className="p-2">
          <View className="flex-row flex-wrap">
            {calendarGrid.map((item, index) => (
              <View key={index} className="w-[14.28%] aspect-square p-1">
                {item ? (
                  <Pressable
                    onPress={() => showDayDetail(item.day)}
                    className="flex-1 active:scale-95"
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
                      <P
                        style={{
                          color: getTypeColor(getDayType(item)).textColor,
                          fontWeight: "500",
                        }}
                      >
                        {item.day}
                      </P>

                      {/* Prayer Activity Indicator */}
                      {hasPrayerActivity(item.day) && (
                        <View className="absolute top-0 right-0">
                          <View
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: colors.terracotta,
                            }}
                          />
                        </View>
                      )}

                      {/* Feast Day Indicator */}
                      {item.feast_level >= 4 && (
                        <View className="absolute top-0 left-0">
                          <View
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: colors.terracotta,
                              opacity: 0.7,
                            }}
                          />
                        </View>
                      )}
                    </View>
                  </Pressable>
                ) : (
                  <View className="flex-1" />
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Legend */}
        <Card className="mx-2 mt-4">
          <CardContent className="p-4">
            <P className="font-bold mb-2">Legend:</P>
            <View className="flex-row flex-wrap">
              {[
                { type: "major-feast", label: "Major Feast" },
                { type: "feast", label: "Feast Day" },
                { type: "fast", label: "Fast Day" },
                { type: "strict-fast", label: "Strict Fast" },
              ].map(({ type, label }) => (
                <View key={type} className="flex-row items-center mr-4 mb-2">
                  <View
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 6,
                      backgroundColor: getTypeColor(type).bgColor,
                      marginRight: 4,
                    }}
                  />
                  <Small>{label}</Small>
                </View>
              ))}

              {/* Prayer Activity Legend */}
              <View className="flex-row items-center mr-4 mb-2">
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: colors.terracotta,
                    marginRight: 4,
                  }}
                />
                <Small>Prayer Activity</Small>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* Important feast days this month */}
        {monthData && monthData.length > 0 && (
          <Card className="mx-2 mt-4 mb-2">
            <CardContent className="p-4">
              <P className="font-bold mb-2">Feast Days This Month:</P>
              {monthData
                .filter((day) => day.feast_level >= 4)
                .map((day, index) => (
                  <Pressable
                    key={index}
                    className="mb-2 active:scale-95"
                    onPress={() => showDayDetail(day.day)}
                  >
                    <P className="font-medium">
                      {day.day}: {day.summary_title || day.feasts[0]}
                    </P>
                    <Small className="text-muted-foreground">
                      {day.feast_level_description}
                    </Small>
                  </Pressable>
                ))}
            </CardContent>
          </Card>
        )}

        {/* Prayer Summary for the Month */}
        <Card className="mx-2 mt-2 mb-6">
          <CardContent className="p-4">
            <P className="font-bold mb-2">Prayer Activity:</P>
            {prayerRecords && Object.keys(prayerRecords).length > 0 ? (
              <>
                <View className="flex-row justify-between items-center mb-2">
                  <Small>Total Prayer Days:</Small>
                  <P className="font-medium">
                    {Object.keys(prayerRecords).length}
                  </P>
                </View>
                <View className="flex-row justify-between items-center mb-2">
                  <Small>Total Prayer Time:</Small>
                  <P className="font-medium">
                    {(() => {
                      const totalSeconds = Object.values(prayerRecords).reduce(
                        (total, record) => total + record.totalPrayerTime,
                        0,
                      );
                      const hours = Math.floor(totalSeconds / 3600);
                      const minutes = Math.floor((totalSeconds % 3600) / 60);
                      return `${hours ? `${hours}h ` : ""}${minutes}m`;
                    })()}
                  </P>
                </View>
                <View className="h-2 bg-secondary rounded-full mt-2 mb-4">
                  <View
                    className="h-2 bg-primary rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        (Object.keys(prayerRecords).length /
                          getDaysInMonth(currentDate)) *
                          100,
                      )}%`,
                    }}
                  />
                </View>
              </>
            ) : (
              <Small className="text-muted-foreground">
                No prayer activity recorded this month.
              </Small>
            )}
          </CardContent>
        </Card>
      </ScrollView>
    </ScreenLayout>
  );
};

export default CalendarScreen;
