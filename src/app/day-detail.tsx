import React from "react";
import { View, ScrollView } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { trpc } from "@/utils/trpc";
import { useThemeColors } from "@/utils/useThemeColors";
import { H2, P, Muted } from "@/components/ui/typography";
import { ContentCard } from "@/components/ContentCard";
import ActionButton from "@/components/ActionButton";
import { Ionicons } from "@expo/vector-icons";
import ScreenLayout from "@/components/ScreenLayout";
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

  // Fetch saint images for this date
  const [saintImages] = trpc.getSaintImages.useSuspenseQuery({
    month: validMonth,
    day: validDay,
  });

  // Custom header content
  const headerContent = (
    <View className="p-4 space-y-4">
      {/* Fasting Information */}
      {dayData?.fast_level_desc && (
        <View className="w-full flex items-center">
          <FastingIcon
            type={dayData.fast_level_desc}
            exception={dayData.fast_exception_desc}
          />
        </View>
      )}

      <View className="items-center">
        <P className="text-primary-foreground text-lg font-semibold mb-1">
          {dayData?.summary_title}
        </P>
      </View>
    </View>
  );

  return (
    <ScreenLayout showHeaderGradient headerContent={headerContent}>
      <Stack.Screen
        options={{
          headerShown: false,
          presentation: "modal",
        }}
      />

      {/* Saint Card */}
      <SaintCard
        saintImages={saintImages}
        todayData={dayData}
        onImageIndexChange={() => {}}
      />

      {/* Saints Section */}
      {dayData?.saints && dayData.saints.length > 0 && (
        <ContentCard title="Saints of the Day" icon="person-outline">
          <View>
            {dayData.saints.map((saint, index) => (
              <P key={index} className="mb-1">
                • {saint}
              </P>
            ))}
          </View>
        </ContentCard>
      )}

      {/* Readings Section */}
      {dayData?.readings && dayData.readings.length > 0 && (
        <ContentCard title="Scripture Readings" icon="book-outline">
          <View>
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
          </View>
        </ContentCard>
      )}

      {/* Feast Information */}
      {dayData?.feasts && dayData.feasts.length > 0 && (
        <ContentCard title="Feast Information" icon="calendar-outline">
          <View>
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
          </View>
        </ContentCard>
      )}

      {/* Close Button */}
      <View className="p-4">
        <ActionButton
          label="Close"
          icon="close-circle-outline"
          variant="secondary"
          onPress={() => router.back()}
          className="mt-2"
        />
      </View>
    </ScreenLayout>
  );
};

export default DayDetailModal;
