import React, { useState, useRef, useEffect } from "react";
import {
  View,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { DaySchema } from "@/types/orthocal-api";
import { P, Muted } from "@/components/ui/typography";
import { ContentCard } from "@/components/ContentCard";

interface SaintImage {
  imageUrl: string;
}

interface SaintCardProps {
  saintImages: SaintImage[];
  todayData?: DaySchema;
  onImageIndexChange?: (index: number) => void;
}

export const SaintCard: React.FC<SaintCardProps> = ({
  saintImages,
  todayData,
  onImageIndexChange,
}) => {
  const router = useRouter();
  const [imageError, setImageError] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const screenWidth = Dimensions.get("window").width;
  const scrollViewRef = useRef<ScrollView>(null);
  const autoScrollTimer = useRef<NodeJS.Timeout>();

  // Auto scroll functionality
  useEffect(() => {
    if (!saintImages || saintImages.length <= 1 || isScrolling) return;

    const startAutoScroll = () => {
      autoScrollTimer.current = setInterval(() => {
        const nextIndex = (currentImageIndex + 1) % saintImages.length;
        setCurrentImageIndex(nextIndex);
        onImageIndexChange?.(nextIndex);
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
  }, [
    currentImageIndex,
    saintImages,
    isScrolling,
    screenWidth,
    onImageIndexChange,
  ]);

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
    onImageIndexChange?.(pageNum);
    setIsScrolling(false);
  };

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
    // Find the corresponding saint and story
    const currentSaint = todayData?.saints?.[currentImageIndex];
    // Find story that matches the current saint's name
    const currentStory = todayData?.stories?.find(
      (story) => story.title === currentSaint
    );

    // Only navigate if we have a story for this saint
    if (currentStory) {
      router.push({
        pathname: "/saint-of-day",
        params: {
          month: todayData?.month || new Date().getMonth() + 1,
          day: todayData?.day || new Date().getDate(),
          imageUrl: saintImages[currentImageIndex]?.imageUrl,
          saint: currentSaint,
          story: currentStory.story || "",
          readings: JSON.stringify(todayData?.readings || []),
        },
      });
    }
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
        {saintImages.map((image, index) => {
          const saint = todayData?.saints?.[index];
          const hasStory = todayData?.stories?.some(
            (story) => story.title === saint
          );

          return (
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
                    <P className="text-white text-xl font-bold">{saint}</P>
                    {hasStory ? (
                      <Muted className="text-white/90">
                        Tap to read the full story
                      </Muted>
                    ) : (
                      <Muted className="text-white/60">
                        No story available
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
          );
        })}
      </ScrollView>
    </TouchableOpacity>
  );
};
