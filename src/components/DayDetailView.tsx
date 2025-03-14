import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { trpc } from "@/utils/trpc";
import { format } from "date-fns";
import { DaySchema } from "@/types/orthocal-api";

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
  // Only fetch when year/month/day are valid and modal is visible
  const shouldFetch = isVisible && year > 0 && month > 0 && day > 0;

  // Only set the input if we should fetch, otherwise pass undefined
  const input = shouldFetch ? { calendar, year, month, day } : undefined;

  // Fetch detailed data for this specific day
  const {
    data: dayData,
    isLoading,
    isError,
    error,
  } = trpc.getCalendarDay.useQuery(input);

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
      <View className="flex-1 bg-white">
        {/* Header with close button */}
        <View className="bg-indigo-600 pt-12 pb-4 px-4">
          <View className="flex-row justify-between items-center">
            <Text className="text-white text-xl font-bold">
              {formatDateString()}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#6366f1" />
            <Text className="mt-2 text-gray-600">Loading day details...</Text>
          </View>
        ) : isError ? (
          <View className="flex-1 justify-center items-center p-4">
            <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
            <Text className="mt-2 text-red-600 font-bold text-lg">
              Error loading data
            </Text>
            <Text className="mt-1 text-gray-600 text-center">
              {error?.message || "Something went wrong. Please try again."}
            </Text>
          </View>
        ) : (
          <ScrollView className="flex-1 p-4">
            {/* Main title */}
            {dayData?.summary_title && (
              <View className="mb-6">
                <Text className="text-2xl font-bold text-center text-indigo-700">
                  {dayData.summary_title}
                </Text>
                {dayData.feast_level_description && (
                  <Text className="text-center text-gray-600 italic">
                    {dayData.feast_level_description}
                  </Text>
                )}
              </View>
            )}

            {/* Saints section */}
            {dayData?.saints && dayData.saints.length > 0 && (
              <View className="mb-6">
                <Text className="text-xl font-bold mb-2">
                  Saints Commemorated Today
                </Text>
                {dayData.saints.map((saint, index) => (
                  <Text key={index} className="text-gray-700 mb-1">
                    • {saint}
                  </Text>
                ))}
              </View>
            )}

            {/* Fasting information */}
            <View className="mb-6 p-3 bg-gray-50 rounded-lg">
              <Text className="text-xl font-bold mb-2">Fasting Guidelines</Text>
              <Text className="text-gray-700">{getFastingInfo(dayData)}</Text>
            </View>

            {/* Readings section */}
            {dayData?.readings && dayData.readings.length > 0 && (
              <View className="mb-6">
                <Text className="text-xl font-bold mb-2">
                  Scripture Readings
                </Text>
                {dayData.readings.map((reading, index) => (
                  <View key={index} className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <Text className="font-bold text-indigo-700">
                      {reading.display}
                    </Text>
                    <Text className="text-gray-500 text-sm mb-2">
                      {reading.source} ({reading.book})
                    </Text>
                    {reading.passage && reading.passage.length > 0 ? (
                      <View className="mt-2 pl-3 border-l-2 border-indigo-200">
                        {reading.passage.slice(0, 3).map((verse, vIndex) => (
                          <Text key={vIndex} className="text-gray-700 mb-1">
                            <Text className="text-gray-500">
                              {verse.verse}:{" "}
                            </Text>
                            {verse.content}
                          </Text>
                        ))}
                        {reading.passage.length > 3 && (
                          <Text className="text-gray-500 italic">
                            ...and {reading.passage.length - 3} more verses
                          </Text>
                        )}
                      </View>
                    ) : (
                      <Text className="text-gray-700">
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
                <Text className="text-xl font-bold mb-2">Feast Days</Text>
                {dayData.feasts.map((feast, index) => (
                  <Text key={index} className="text-gray-700 mb-1">
                    • {feast}
                  </Text>
                ))}
              </View>
            )}

            {/* Saint stories, if available */}
            {dayData?.stories && dayData.stories.length > 0 && (
              <View className="mb-6">
                <Text className="text-xl font-bold mb-2">Saint Stories</Text>
                {dayData.stories.slice(0, 1).map((story, index) => (
                  <View key={index} className="bg-indigo-50 p-3 rounded-lg">
                    <Text className="font-bold text-lg mb-2">
                      {story.title}
                    </Text>
                    <Text className="text-gray-700">
                      {/* Simplify the HTML content by removing tags */}
                      {story.story
                        .replace(/<[^>]*>/g, " ")
                        .replace(/\s+/g, " ")
                        .trim()
                        .substring(0, 500)}
                      ...
                    </Text>
                    <TouchableOpacity className="mt-2">
                      <Text className="text-indigo-600">Read full story</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                {dayData.stories.length > 1 && (
                  <TouchableOpacity className="mt-2">
                    <Text className="text-indigo-600 text-center">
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
