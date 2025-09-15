import React, { useState, useEffect } from "react";
import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useQuery, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { format } from "date-fns";
import { DaySchema } from "@/types/orthocal-api";
import { useThemeColors } from "@/utils/useThemeColors";
import ScreenLayout from "@/components/ScreenLayout";
import { ContentCard } from "@/components/ContentCard";
import ActionButton from "@/components/ActionButton";
import { P, Muted, Small } from "@/components/ui/typography";
import { SaintCard } from "@/components/SaintCard";
import { FastingIcon } from "@/components/FastingIcon";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

// Explanations for Reading Sources
const READING_SOURCE_EXPLANATIONS: Record<string, string> = {
  Vespers: "Evening prayers, typically read in the late afternoon or evening.",
  Matins: "Morning prayers, often read very early or the night before.",
  Liturgy:
    "Readings for the Divine Liturgy service (main Sunday/Feast service).",
  "1st Hour": "Prayers read around 7 AM.",
  "3rd Hour": "Prayers read around 9 AM.",
  "6th Hour": "Prayers read around Noon.",
  "9th Hour": "Prayers read around 3 PM.",
};

// Explanations for Feast Levels (simplified based on common descriptions)
const FEAST_LEVEL_EXPLANATIONS: Record<string, string> = {
  "Red cross in half circle":
    "Vigil Rank Feast: Highest rank, often involves an All-Night Vigil service.",
  "Red cross":
    "Polyeleos Rank Feast: Major feast, includes special hymns (Polyeleos).",
  "Red squigg (doxology typikon symbol)":
    "Great Doxology Rank Feast: Significant feast where the Great Doxology is sung.",
  "Six Stichera":
    "Six Stichera Rank Feast: Lesser feast marked by specific hymn structures.",
  // Add more levels if needed based on API responses
};

// Updated ReadingItem component with Tooltip triggered by info icon
const ReadingItem = ({
  reading,
}: {
  reading: DaySchema["readings"][number];
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const colors = useThemeColors();
  const sourceExplanation =
    READING_SOURCE_EXPLANATIONS[reading.source] ||
    "Context for this reading source.";

  return (
    <View className="mb-4 p-3 border border-border rounded-lg bg-card">
      <Pressable
        onPress={() => setIsExpanded(!isExpanded)}
        className="flex-row justify-between items-center active:opacity-70 transition-opacity"
      >
        <View className="flex-1 mr-2">
          <View className="flex-row items-center space-x-1">
            <P className="font-semibold text-card-foreground">
              {reading.source}
            </P>
            <Tooltip>
              <TooltipTrigger>
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color={colors.mutedForeground}
                />
              </TooltipTrigger>
              <TooltipContent className="bg-popover border border-border p-2 rounded">
                <P className="text-popover-foreground text-sm">
                  {sourceExplanation}
                </P>
              </TooltipContent>
            </Tooltip>
          </View>
          <P className="text-muted-foreground text-sm mt-0.5">
            - {reading.display}
          </P>
          {reading.description && (
            <Small className="text-muted-foreground mt-1">
              {reading.description}
            </Small>
          )}
        </View>
        <Ionicons
          name={isExpanded ? "chevron-up-outline" : "chevron-down-outline"}
          size={20}
          color={colors.primary}
        />
      </Pressable>

      {isExpanded && reading.passage && reading.passage.length > 0 && (
        <View className="mt-3 pt-3 border-t border-border">
          {reading.passage.map((verse, index) => (
            <P key={index} className="mb-1 text-card-foreground">
              <Muted className="font-bold">{verse.verse}</Muted> {verse.content}
            </P>
          ))}
        </View>
      )}
    </View>
  );
};

const TodayScreen = () => {
  const colors = useThemeColors();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Default to gregorian calendar, can be changed in settings
  const [calendarType, setCalendarType] = useState<"gregorian" | "julian">(
    "gregorian",
  );

  // Actions for fetching external API data
  const getTodayCalendar = useAction(api.orthocalApi.getTodayCalendar);
  const [todayData, setTodayData] = useState<DaySchema | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch today's data when component mounts or calendar type changes
  useEffect(() => {
    const fetchTodayData = async () => {
      try {
        setLoading(true);
        const data = await getTodayCalendar({ calendar: calendarType });
        setTodayData(data);
      } catch (error) {
        console.error("Error fetching today's calendar data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTodayData();
  }, [calendarType, getTodayCalendar]);

  // Fetch saint images for today's date using Convex
  const currentDate = new Date();
  const saintImages = useQuery(api.saintImages.getSaintImages, {
    month: currentDate.getMonth() + 1,
    day: currentDate.getDate(),
  });

  useFocusEffect(
    React.useCallback(() => {
      // Reset to first image and refetch data when screen comes into focus
      setCurrentImageIndex(0);
      const fetchTodayData = async () => {
        try {
          const data = await getTodayCalendar({ calendar: calendarType });
          setTodayData(data);
        } catch (error) {
          console.error("Error fetching today's calendar data:", error);
        }
      };
      fetchTodayData();
    }, [calendarType, getTodayCalendar]),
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
    return data.saints[0];
  };

  // Get all saints for the day
  const getAllSaints = (data?: DaySchema) => {
    if (!data || !data.saints || data.saints.length === 0) {
      return [];
    }

    return data.saints;
  };

  const allSaints = getAllSaints(todayData);

  // Custom header content for the Today screen
  const headerContent = (
    <View className="p-4 space-y-4">
      {/* Fasting Information */}
      {todayData?.fast_level_desc && (
        <View className="w-full flex items-center">
          <FastingIcon
            type={todayData.fast_level_desc}
            exception={todayData.fast_exception_desc}
          />
        </View>
      )}

      <View className="items-center">
        <P className="text-primary-foreground text-lg font-semibold mb-1">
          Today is {formatDate(todayData)}
        </P>
        <P className="text-primary-foreground text-2xl font-bold mb-2">
          {todayData?.summary_title || getSaintOfDay(todayData)}
        </P>
      </View>
    </View>
  );

  return (
    <ScreenLayout showHeaderGradient headerContent={headerContent}>
      {/* Daily Reading Section - Updated */}
      {todayData?.readings && todayData.readings.length > 0 && (
        <>
          <View className="h-4"></View>
          <ContentCard
            title="Daily Readings"
            icon="book-outline"
            // Removed onPress as the card itself isn't interactive now
          >
            <View className="space-y-2">
              <P className="text-muted-foreground mb-3">
                Engaging with the daily scripture readings is a core part of
                Orthodox spiritual life, connecting us to the Church's rhythm
                and teachings throughout the year.
              </P>
              {todayData.readings.map((reading, index) => (
                <ReadingItem key={index} reading={reading} />
              ))}
            </View>
          </ContentCard>
        </>
      )}

      {/* Saint of the Day Section */}
      <SaintCard
        saintImages={saintImages}
        todayData={todayData}
        onImageIndexChange={setCurrentImageIndex}
      />

      {/* Prayer Section */}
      <ContentCard title="Daily Prayer" icon="heart-outline" onPress={() => {}}>
        <ActionButton
          label="Morning Prayers"
          icon="play-circle-outline"
          variant="secondary"
          onPress={() => {}}
          className="mt-2"
        />
      </ContentCard>

      {/* Feast Information (if applicable) - Added Tooltip for level */}
      {todayData?.feasts && todayData.feasts.length > 0 && (
        <ContentCard
          title="Feast Day"
          icon="calendar-outline"
          onPress={() => {}}
        >
          <View>
            {todayData.feasts.map((feast, index) => (
              <P key={index} className="mb-1">
                • {feast}
              </P>
            ))}
            {todayData.feast_level_description && (
              <Tooltip>
                <TooltipTrigger>
                  <Muted className="mt-2 italic text-primary underline decoration-dotted">
                    Feast Level: {todayData.feast_level_description}
                  </Muted>
                </TooltipTrigger>
                <TooltipContent className="bg-popover border border-border p-2 rounded">
                  <P className="text-popover-foreground text-sm">
                    {FEAST_LEVEL_EXPLANATIONS[
                      todayData.feast_level_description
                    ] || "Explanation for this feast level."}
                  </P>
                </TooltipContent>
              </Tooltip>
            )}
          </View>
        </ContentCard>
      )}
    </ScreenLayout>
  );
};

export default TodayScreen;
