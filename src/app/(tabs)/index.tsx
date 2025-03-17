import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Pressable,
  ImageBackground,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from "react-native";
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
import { useRouter } from "expo-router";

const TodayScreen = () => {
  const colors = useThemeColors();
  const [imageError, setImageError] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const screenWidth = Dimensions.get("window").width;
  const scrollViewRef = useRef<ScrollView>(null);
  const autoScrollTimer = useRef<NodeJS.Timeout>();
  const router = useRouter();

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
      setImageError(false); // Reset image error state when screen comes into focus
      setCurrentImageIndex(0); // Reset to first image
    }, [refetch, refetchImages])
  );

  // Auto scroll functionality
  useEffect(() => {
    if (!saintImages || saintImages.length <= 1 || isScrolling) return;

    const startAutoScroll = () => {
      autoScrollTimer.current = setInterval(() => {
        const nextIndex = (currentImageIndex + 1) % saintImages.length;
        setCurrentImageIndex(nextIndex);
        scrollViewRef.current?.scrollTo({
          x: (screenWidth - 32) * nextIndex,
          animated: true,
        });
      }, 5000); // Change image every 5 seconds
    };

    startAutoScroll();

    return () => {
      if (autoScrollTimer.current) {
        clearInterval(autoScrollTimer.current);
      }
    };
  }, [currentImageIndex, saintImages, isScrolling, screenWidth]);

  // Handle scroll start
  const handleScrollBegin = () => {
    setIsScrolling(true);
    if (autoScrollTimer.current) {
      clearInterval(autoScrollTimer.current);
    }
  };

  // Handle scroll end
  const handleScrollEnd = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset;
    const viewSize = event.nativeEvent.layoutMeasurement;

    // Calculate page number
    const pageNum = Math.floor(contentOffset.x / viewSize.width);
    setCurrentImageIndex(pageNum);
    setIsScrolling(false);
  };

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
    <View className="items-center p-4">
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

  // Render saint card with image background
  const renderSaintCard = () => {
    if (!saintImages || saintImages.length === 0 || imageError) {
      return (
        <ContentCard
          title="Saints of the Day"
          icon="person-outline"
          onPress={() => {}}
        >
          <P>No saint information available for today.</P>
        </ContentCard>
      );
    }

    const handleSaintPress = () => {
      router.push({
        pathname: "/saint-of-day",
        params: {
          month: todayData?.month || new Date().getMonth() + 1,
          day: todayData?.day || new Date().getDate(),
          imageUrl: saintImages[currentImageIndex]?.imageUrl,
        },
      });
    };

    return (
      <TouchableOpacity
        className="w-full mb-4 overflow-hidden rounded-lg"
        onPress={handleSaintPress}
        activeOpacity={0.9}
      >
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScrollBeginDrag={handleScrollBegin}
          onMomentumScrollEnd={handleScrollEnd}
        >
          {saintImages.map((image, index) => (
            <ImageBackground
              key={index}
              source={{ uri: image.imageUrl }}
              className="w-full"
              style={{ width: screenWidth - 32, height: 320 }}
              imageStyle={{ opacity: 0.9 }}
              onError={() => setImageError(true)}
            >
              <View className="flex-1 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                <View className="flex-1 justify-between p-4">
                  <View className="flex-row items-center space-x-2">
                    <Ionicons name="person-outline" size={20} color="white" />
                    <P className="text-white font-semibold text-lg">
                      Saints of the Day
                    </P>
                  </View>

                  <View className="space-y-2">
                    <P className="text-white text-xl font-bold">
                      {getSaintOfDay(todayData)}
                    </P>
                    {todayData?.stories && todayData.stories.length > 0 && (
                      <Muted className="text-white/90">
                        Tap to read the full story
                      </Muted>
                    )}
                    <View className="flex-row justify-between items-center mt-2">
                      {todayData?.saints && todayData.saints.length > 1 && (
                        <Muted className="text-white/80">
                          +{todayData.saints.length - 1} more saints
                        </Muted>
                      )}
                      <View className="bg-white/20 rounded-full px-3 py-1 backdrop-blur-sm">
                        <P className="text-white text-xs">
                          {index + 1}/{saintImages.length}
                        </P>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </ImageBackground>
          ))}
        </ScrollView>
      </TouchableOpacity>
    );
  };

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

      {/* Saint of the Day Section - Now using the new design */}
      {renderSaintCard()}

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
