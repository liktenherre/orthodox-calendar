import React, { useEffect, useState } from "react";
import { View, ScrollView, ActivityIndicator } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { format } from "date-fns";
import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useThemeColors } from "@/utils/useThemeColors";
import { H2, H3, P, Small, Muted } from "@/components/ui/typography";
import { Card, CardContent } from "@/components/ui/card";
import { Ionicons } from "@expo/vector-icons";
import { PrayerRecord } from "@/trpc-server/routers/_app";

const DayDetailScreen = () => {
  const colors = useThemeColors();
  const params = useLocalSearchParams();
  const { calendar, year, month, day } = params;

  // Format the date for display
  const formattedDate = format(
    new Date(`${year}-${month}-${day}`),
    "MMMM d, yyyy",
  );

  // Action for fetching calendar data
  const getCalendarDay = useAction(api.orthocalApi.getCalendarDay);
  const [dayData, setDayData] = useState<any>(null);
  const [isCalendarLoading, setIsCalendarLoading] = useState(true);

  // Fetch calendar data when component mounts
  React.useEffect(() => {
    const fetchDayData = async () => {
      try {
        setIsCalendarLoading(true);
        const data = await getCalendarDay({
          calendar: (calendar as "gregorian" | "julian") || "gregorian",
          year: parseInt(year as string),
          month: parseInt(month as string),
          day: parseInt(day as string),
        });
        setDayData(data);
      } catch (error) {
        console.error("Error fetching calendar day data:", error);
      } finally {
        setIsCalendarLoading(false);
      }
    };

    fetchDayData();
  }, [calendar, year, month, day, getCalendarDay]);

  // Create date string for prayer records lookup
  const dateString = `${year}-${String(month).padStart(2, "0")}-${String(
    day,
  ).padStart(2, "0")}`;

  // Fetch prayer records
  const prayerRecordsData = useQuery(api.prayer.getPrayerRecords, {});

  // Get prayer goals
  const prayerGoals = useQuery(api.prayer.getPrayerGoals);

  // Extract the prayer record for this day
  const [prayerRecord, setPrayerRecord] = useState<PrayerRecord | null>(null);

  // Extract completed goals for this day
  const [completedGoalsList, setCompletedGoalsList] = useState<any[]>([]);

  useEffect(() => {
    if (prayerRecordsData && dateString in prayerRecordsData) {
      setPrayerRecord(prayerRecordsData[dateString]);

      // Match completed goal IDs with actual goal objects
      if (
        prayerGoals &&
        prayerRecordsData[dateString].completedGoals.length > 0
      ) {
        const completed = prayerGoals.filter((goal) =>
          prayerRecordsData[dateString].completedGoals.includes(goal.id),
        );
        setCompletedGoalsList(completed);
      }
    }
  }, [prayerRecordsData, prayerGoals, dateString]);

  // Format prayer time
  const formatPrayerTime = (timeInSeconds: number) => {
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = timeInSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: formattedDate,
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.primaryForeground,
        }}
      />

      {isCalendarLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView className="flex-1 p-4">
          {/* Calendar Data Section */}
          {dayData && (
            <>
              {/* Saints of the Day */}
              <Card className="mb-4">
                <CardContent className="p-4">
                  <H3 className="mb-2">Saints of the Day</H3>
                  {dayData.saints.length > 0 ? (
                    <>
                      {dayData.saints.map((saint, index) => (
                        <P key={index} className="mb-1">
                          {saint}
                        </P>
                      ))}
                    </>
                  ) : (
                    <Muted>No saints listed for this day.</Muted>
                  )}
                </CardContent>
              </Card>

              {/* Scripture Readings */}
              {dayData.readings && dayData.readings.length > 0 && (
                <Card className="mb-4">
                  <CardContent className="p-4">
                    <H3 className="mb-2">Scripture Readings</H3>
                    {dayData.readings.map((reading, index) => (
                      <View key={index} className="mb-2">
                        <P className="font-medium">{reading.display}</P>
                        <Small className="text-muted-foreground">
                          {reading.description}
                        </Small>
                      </View>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Fasting Guidelines */}
              <Card className="mb-4">
                <CardContent className="p-4">
                  <H3 className="mb-2">Fasting Guidelines</H3>
                  <P>
                    {dayData.fast_level_desc ||
                      "No fasting restrictions for this day."}
                  </P>
                  {dayData.fast_level > 0 && (
                    <Small className="text-muted-foreground mt-1">
                      Fast Level: {dayData.fast_level} -{" "}
                      {dayData.fast_level_desc}
                    </Small>
                  )}
                </CardContent>
              </Card>

              {/* Feast Information */}
              {dayData.feasts && dayData.feasts.length > 0 && (
                <Card className="mb-4">
                  <CardContent className="p-4">
                    <H3 className="mb-2">Feast Information</H3>
                    {dayData.feasts.map((feast, index) => (
                      <P key={index} className="mb-1">
                        {feast}
                      </P>
                    ))}
                    {dayData.feast_level > 0 && (
                      <Small className="text-muted-foreground mt-1">
                        Feast Level: {dayData.feast_level} -{" "}
                        {dayData.feast_level_description}
                      </Small>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Prayer Data Section */}
          <Card className="mb-4">
            <CardContent className="p-4">
              <H3 className="mb-2">
                <View className="flex-row items-center">
                  <Ionicons
                    name="flame-outline"
                    size={20}
                    color={colors.primary}
                    style={{ marginRight: 8 }}
                  />
                  <P>Prayer Activity</P>
                </View>
              </H3>

              {prayerRecord ? (
                <View>
                  {/* Prayer Time */}
                  <View className="flex-row items-center mb-3">
                    <View className="w-10 h-10 rounded-full bg-primary items-center justify-center mr-3">
                      <Ionicons
                        name="time-outline"
                        size={20}
                        color={colors.primaryForeground}
                      />
                    </View>
                    <View>
                      <Small className="text-muted-foreground">
                        Total Prayer Time
                      </Small>
                      <P className="font-semibold">
                        {formatPrayerTime(prayerRecord.totalPrayerTime)}
                      </P>
                    </View>
                  </View>

                  {/* Completed Goals */}
                  {completedGoalsList.length > 0 ? (
                    <>
                      <P className="font-medium mb-2">Completed Prayers:</P>
                      {completedGoalsList.map((goal) => (
                        <View
                          key={goal.id}
                          className="flex-row items-center mb-2"
                        >
                          <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color={colors.primary}
                            style={{ marginRight: 8 }}
                          />
                          <P>{goal.name}</P>
                        </View>
                      ))}
                    </>
                  ) : (
                    <P className="text-muted-foreground">
                      No specific prayers completed this day.
                    </P>
                  )}
                </View>
              ) : (
                <View className="py-2">
                  <P className="text-muted-foreground">
                    No prayer activity recorded for this day.
                  </P>
                </View>
              )}
            </CardContent>
          </Card>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default DayDetailScreen;
