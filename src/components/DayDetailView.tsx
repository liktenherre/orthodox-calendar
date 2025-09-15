import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAction } from "convex/react";
import { api } from "~/convex/_generated/api";
import { format } from "date-fns";
import { DaySchema } from "@/types/orthocal-api";
import { useThemeColors } from "@/utils/useThemeColors";
import { LinearGradient } from "expo-linear-gradient";

interface DayDetailViewProps {
  isVisible: boolean;
  onClose: () => void;
  calendar: "gregorian" | "julian";
  year: number;
  month: number;
  day: number;
}

const DayDetailView: React.FC<DayDetailViewProps> = ({
  isVisible,
  onClose,
  calendar,
  year,
  month,
  day,
}) => {
  const colors = useThemeColors();

  // State for manual data management since actions don't auto-fetch
  const [dayData, setDayData] = useState<DaySchema | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Action for fetching calendar data
  const getCalendarDay = useAction(api.orthocalApi.getCalendarDay);

  // Fetch calendar data when component mounts or dependencies change
  useEffect(() => {
    const fetchDayData = async () => {
      // Only fetch when year/month/day are valid and modal is visible
      const shouldFetch = isVisible && year > 0 && month > 0 && day > 0;
      if (!shouldFetch) return;

      try {
        setIsLoading(true);
        setIsError(false);
        setError(null);
        const data = await getCalendarDay({
          calendar,
          year,
          month,
          day,
        });
        setDayData(data);
      } catch (err) {
        console.error("Error fetching calendar day data:", err);
        setIsError(true);
        setError(
          err instanceof Error
            ? err
            : new Error("Failed to fetch calendar data"),
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchDayData();
  }, [isVisible, calendar, year, month, day, getCalendarDay]);

  // Format date for display
  const formatDateString = () => {
    if (!year || !month || !day) return "";
    const date = new Date(year, month - 1, day);
    return format(date, "MMMM do, yyyy");
  };

  // Get fasting information
  const getFastingInfo = (data?: DaySchema) => {
    if (!data) return "No fasting information available";

    if (data.fast_exception && data.fast_exception_desc) {
      return `${data.fast_level_desc} (${data.fast_exception_desc})`;
    }

    return data.fast_level_desc || "No fasting information available";
  };

  // Don't render anything if not visible
  if (!isVisible) {
    return null;
  }

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-background">
        {/* Header with close button */}
        <LinearGradient
          colors={[colors.primary, colors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          className="pt-12 pb-4 px-4"
        >
          <View className="flex-row justify-between items-center">
            <Text className="text-white text-xl font-bold">
              {formatDateString()}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Content */}
        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={colors.primary} />
            <Text className="mt-2 text-muted-foreground">
              Loading day details...
            </Text>
          </View>
        ) : isError ? (
          <View className="flex-1 justify-center items-center p-4">
            <Ionicons
              name="alert-circle-outline"
              size={48}
              color={colors.destructive}
            />
            <Text className="mt-2 text-destructive font-bold text-lg">
              Error loading data
            </Text>
            <Text className="mt-1 text-muted-foreground text-center">
              {error?.message || "Something went wrong. Please try again."}
            </Text>
          </View>
        ) : (
          <ScrollView className="flex-1 p-4">
            {/* Main title */}
            {dayData?.summary_title && (
              <View className="mb-6">
                <Text className="text-2xl font-bold text-center text-primary">
                  {dayData.summary_title}
                </Text>
                {dayData.feast_level_description && (
                  <Text className="text-center text-muted-foreground italic">
                    {dayData.feast_level_description}
                  </Text>
                )}
              </View>
            )}

            {/* Saints section */}
            {dayData?.saints && dayData.saints.length > 0 && (
              <View className="mb-6">
                <Text className="text-xl font-bold mb-2 text-foreground">
                  Saints Commemorated Today
                </Text>
                {dayData.saints.map((saint, index) => (
                  <Text key={index} className="text-foreground mb-1">
                    • {saint}
                  </Text>
                ))}
              </View>
            )}

            {/* Fasting information */}
            <View className="mb-6 p-3 bg-muted rounded-lg">
              <Text className="text-xl font-bold mb-2 text-foreground">
                Fasting Guidelines
              </Text>
              <Text className="text-foreground">{getFastingInfo(dayData)}</Text>
            </View>

            {/* Readings section */}
            {dayData?.readings && dayData.readings.length > 0 && (
              <View className="mb-6">
                <Text className="text-xl font-bold mb-2 text-foreground">
                  Scripture Readings
                </Text>
                {dayData.readings.map((reading, index) => (
                  <View key={index} className="mb-4 p-3 bg-muted rounded-lg">
                    <Text className="font-bold text-primary">
                      {reading.display}
                    </Text>
                    <Text className="text-muted-foreground text-sm mb-2">
                      {reading.source} ({reading.book})
                    </Text>
                    {reading.passage && reading.passage.length > 0 ? (
                      <View
                        style={{
                          marginTop: 8,
                          paddingLeft: 12,
                          borderLeftWidth: 2,
                          borderLeftColor: `${colors.primary}40`,
                        }}
                      >
                        {reading.passage.slice(0, 3).map((verse, vIndex) => (
                          <Text key={vIndex} className="text-foreground mb-1">
                            <Text className="text-muted-foreground">
                              {verse.verse}:{" "}
                            </Text>
                            {verse.content}
                          </Text>
                        ))}
                        {reading.passage.length > 3 && (
                          <Text className="text-muted-foreground italic">
                            ...and {reading.passage.length - 3} more verses
                          </Text>
                        )}
                      </View>
                    ) : (
                      <Text className="text-foreground">
                        {reading.description}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            )}

            {/* Feast information */}
            {dayData?.feasts && dayData.feasts.length > 0 && (
              <View className="mb-6">
                <Text className="text-xl font-bold mb-2 text-foreground">
                  Feast Days
                </Text>
                {dayData.feasts.map((feast, index) => (
                  <Text key={index} className="text-foreground mb-1">
                    • {feast}
                  </Text>
                ))}
              </View>
            )}

            {/* Saint stories, if available */}
            {dayData?.stories && dayData.stories.length > 0 && (
              <View className="mb-6">
                <Text className="text-xl font-bold mb-2 text-foreground">
                  Saint Stories
                </Text>
                {dayData.stories.slice(0, 1).map((story, index) => (
                  <View key={index} className="bg-secondary p-3 rounded-lg">
                    <Text className="font-bold text-lg mb-2 text-foreground">
                      {story.title}
                    </Text>
                    <Text className="text-foreground">
                      {/* Simplify the HTML content by removing tags */}
                      {story.story
                        .replace(/<[^>]*>/g, " ")
                        .replace(/\s+/g, " ")
                        .trim()
                        .substring(0, 500)}
                      ...
                    </Text>
                    <TouchableOpacity className="mt-2">
                      <Text className="text-primary">Read full story</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                {dayData.stories.length > 1 && (
                  <TouchableOpacity className="mt-2">
                    <Text className="text-primary text-center">
                      View all {dayData.stories.length} stories
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
};

export default DayDetailView;
