import React from "react";
import { View, ScrollView } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { trpc } from "@/utils/trpc";
import { useThemeColors } from "@/utils/useThemeColors";
import { H2, P, Muted } from "@/components/ui/typography";
import { Card, CardContent } from "@/components/ui/card";
import ActionButton from "@/components/ActionButton";
import { Ionicons } from "@expo/vector-icons";

const DayDetailModal = () => {
  const colors = useThemeColors();
  const router = useRouter();
  const { calendar, year, month, day } = useLocalSearchParams<{
    calendar: "gregorian" | "julian";
    year: string;
    month: string;
    day: string;
  }>();

  // Validate and parse params
  const validYear = Math.max(1583, parseInt(year || "1583", 10));
  const validMonth = parseInt(month || "1", 10);
  const validDay = parseInt(day || "1", 10);

  // Fetch day details using suspense
  const [dayData] = trpc.getCalendarDay.useSuspenseQuery({
    calendar: calendar || "gregorian",
    year: validYear,
    month: validMonth,
    day: validDay,
  });

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerTitle: dayData?.summary_title || "Day Details",
          headerRight: () => (
            <ActionButton
              icon="close-outline"
              label=""
              variant="ghost"
              size="icon"
              onPress={() => router.back()}
            />
          ),
          presentation: "modal",
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.foreground,
        }}
      />

      <ScrollView className="flex-1 p-4">
        {/* Saints Section */}
        {dayData?.saints && dayData.saints.length > 0 && (
          <Card className="mb-4">
            <CardContent className="p-4">
              <View className="flex-row items-center mb-2">
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={colors.primary}
                  style={{ marginRight: 8 }}
                />
                <P className="font-bold">Saints of the Day</P>
              </View>
              {dayData.saints.map((saint, index) => (
                <P key={index} className="mb-1">
                  • {saint}
                </P>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Readings Section */}
        {dayData?.readings && dayData.readings.length > 0 && (
          <Card className="mb-4">
            <CardContent className="p-4">
              <View className="flex-row items-center mb-2">
                <Ionicons
                  name="book-outline"
                  size={20}
                  color={colors.primary}
                  style={{ marginRight: 8 }}
                />
                <P className="font-bold">Scripture Readings</P>
              </View>
              {dayData.readings.map((reading, index) => (
                <View key={index} className="mb-4">
                  <P className="font-medium mb-1">{reading.display}</P>
                  {reading.passage && reading.passage.length > 0 && (
                    <>
                      <P className="mb-1 italic">
                        "{reading.passage[0].content}"
                      </P>
                      {reading.passage.length > 1 && (
                        <Muted>... (tap to read full passage)</Muted>
                      )}
                    </>
                  )}
                </View>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Fasting Section */}
        {dayData?.fast_level_desc && (
          <Card className="mb-4">
            <CardContent className="p-4">
              <View className="flex-row items-center mb-2">
                <Ionicons
                  name="restaurant-outline"
                  size={20}
                  color={colors.primary}
                  style={{ marginRight: 8 }}
                />
                <P className="font-bold">Fasting Guidelines</P>
              </View>
              <P>{dayData.fast_level_desc}</P>
              {dayData.fast_exception_desc && (
                <P className="mt-2 text-muted-foreground">
                  Exception: {dayData.fast_exception_desc}
                </P>
              )}
            </CardContent>
          </Card>
        )}

        {/* Feast Information */}
        {dayData?.feasts && dayData.feasts.length > 0 && (
          <Card className="mb-4">
            <CardContent className="p-4">
              <View className="flex-row items-center mb-2">
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={colors.primary}
                  style={{ marginRight: 8 }}
                />
                <P className="font-bold">Feast Information</P>
              </View>
              {dayData.feasts.map((feast, index) => (
                <P key={index} className="mb-1">
                  • {feast}
                </P>
              ))}
              {dayData.feast_level_description && (
                <Muted className="mt-2">
                  Level: {dayData.feast_level_description}
                </Muted>
              )}
            </CardContent>
          </Card>
        )}
      </ScrollView>
    </View>
  );
};

export default DayDetailModal;
