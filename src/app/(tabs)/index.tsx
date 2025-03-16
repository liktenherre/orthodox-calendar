import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { trpc } from "@/utils/trpc";
import { format } from "date-fns";
import { DaySchema } from "@/types/orthocal-api";
import { useThemeColors } from "@/utils/useThemeColors";
import ScreenLayout from "@/components/ScreenLayout";
import ContentCard from "@/components/ContentCard";
import ActionButton from "@/components/ActionButton";
import { P, Muted } from "@/components/ui/typography";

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

  // Custom header content for the Today screen
  const headerContent = (
    <View className="items-center">
      <P className="text-primary-foreground text-lg font-semibold mb-1">
        Today is {formatDate(todayData)}
      </P>
      <P className="text-primary-foreground text-2xl font-bold mb-2">
        {todayData?.summary_title || getSaintOfDay(todayData)}
      </P>
      <P className="text-primary-foreground text-base opacity-80">
        {getFastingInfo(todayData)}
      </P>
    </View>
  );

  return (
    <ScreenLayout showHeaderGradient headerContent={headerContent}>
      {/* Daily Reading Section */}
      {mainReading && (
        <ContentCard
          title="Daily Reading"
          icon="book-outline"
          onPress={() => {}}
        >
          <View>
            {mainReading.passage && mainReading.passage.length > 0 ? (
              <>
                <P className="mb-2">
                  "{mainReading.passage[0].content}"
                  {mainReading.passage.length > 1 && "..."}
                </P>
                <Muted className="italic">{mainReading.display}</Muted>
              </>
            ) : (
              <>
                <P className="mb-2">
                  {mainReading.description || mainReading.display}
                </P>
                <Muted className="italic">{mainReading.display}</Muted>
              </>
            )}
          </View>
        </ContentCard>
      )}

      {/* Saint of the Day Section */}
      <ContentCard
        title="Saint of the Day"
        icon="person-outline"
        onPress={() => {}}
      >
        {todayData?.saints && todayData.saints.length > 0 ? (
          <View>
            <P>{getSaintOfDay(todayData)}</P>
            {todayData.stories && todayData.stories.length > 0 && (
              <Muted className="mt-2">Tap to read the full story.</Muted>
            )}
          </View>
        ) : (
          <P>No saint information available for today.</P>
        )}
      </ContentCard>

      {/* Fasting Guidelines Section */}
      <ContentCard
        title="Fasting Guidelines"
        icon="restaurant-outline"
        onPress={() => {}}
      >
        <P>{getFastingInfo(todayData)}</P>
      </ContentCard>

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

      {/* Feast Information (if applicable) */}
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
            <Muted className="mt-2 italic">
              Feast Level: {todayData.feast_level_description}
            </Muted>
          </View>
        </ContentCard>
      )}
    </ScreenLayout>
  );
};

export default TodayScreen;
