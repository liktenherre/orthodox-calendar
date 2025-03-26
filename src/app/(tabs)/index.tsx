import React, { useState, useEffect } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { trpc } from "@/utils/trpc";
import { format } from "date-fns";
import { DaySchema } from "@/types/orthocal-api";
import { useThemeColors } from "@/utils/useThemeColors";
import ScreenLayout from "@/components/ScreenLayout";
import { ContentCard } from "@/components/ContentCard";
import ActionButton from "@/components/ActionButton";
import { P, Muted } from "@/components/ui/typography";
import { SaintCard } from "@/components/SaintCard";

const FastingIcon = ({
  type,
  exception,
}: {
  type: string;
  exception?: string;
}) => {
  // Map fasting levels to icons and colors
  const getFastingInfo = (fastLevel: string) => {
    const levels: Record<
      string,
      { icon: keyof typeof Ionicons.glyphMap; color: string }
    > = {
      "Strict Fast": { icon: "close-circle", color: "text-red-500" },
      "Lenten Fast": { icon: "remove-circle", color: "text-orange-500" },
      "Wine and Oil": { icon: "wine", color: "text-yellow-500" },
      "Fish, Wine, and Oil": { icon: "fish", color: "text-green-500" },
      "No Fast": { icon: "restaurant", color: "text-green-500" },
    };

    return levels[fastLevel] || { icon: "help-circle", color: "text-gray-500" };
  };

  const { icon, color } = getFastingInfo(type);

  return (
    <View className="flex-row items-center space-x-2 bg-black/20 rounded-full px-3 py-1.5">
      <Ionicons name={icon} size={16} color="white" />
      <P className={`text-white text-sm ${color}`}>
        {type}
        {exception ? ` (${exception})` : ""}
      </P>
    </View>
  );
};

const TodayScreen = () => {
  const colors = useThemeColors();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Default to gregorian calendar, can be changed in settings
  const [calendarType, setCalendarType] = useState<"gregorian" | "julian">(
    "gregorian"
  );

  // Fetch today's data from the Orthocal API via tRPC using suspense
  const [todayData, { refetch }] = trpc.getTodayCalendar.useSuspenseQuery({
    calendar: calendarType,
  });

  // Fetch saint images for today's date using tRPC
  const [saintImages, { refetch: refetchImages }] =
    trpc.getSaintImages.useSuspenseQuery({
      month: todayData?.month || new Date().getMonth() + 1,
      day: todayData?.day || new Date().getDate(),
    });

  useFocusEffect(
    React.useCallback(() => {
      // Refetch data when screen comes into focus
      refetch();
      refetchImages();
      setCurrentImageIndex(0); // Reset to first image
    }, [refetch, refetchImages])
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
      {/* Daily Reading Section */}
      {mainReading && (
        <>
          <View className="h-4"></View>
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
