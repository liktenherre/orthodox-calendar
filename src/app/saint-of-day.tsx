import React from "react";
import {
  View,
  ScrollView,
  ImageBackground,
  Dimensions,
  StatusBar,
  Platform,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { trpc } from "@/utils/trpc";
import { format } from "date-fns";

import { P, Muted } from "@/components/ui/typography";

const SaintOfDayScreen = () => {
  const { month, day, imageUrl } = useLocalSearchParams<{
    month: string;
    day: string;
    imageUrl: string;
  }>();
  const router = useRouter();
  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;

  // Fetch saint data
  const [todayData] = trpc.getTodayCalendar.useSuspenseQuery({
    calendar: "gregorian",
    requestedMonth: parseInt(month),
    requestedDay: parseInt(day),
  });

  const mainSaint = todayData?.saints?.[0];
  const mainStory = todayData?.stories?.[0]?.content;
  const hymns = todayData?.hymns || [];

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="light-content" />
      <ScrollView className="flex-1" bounces={false}>
        {/* Hero Image Section */}
        <ImageBackground
          source={{ uri: imageUrl }}
          className="w-full"
          style={{ width: screenWidth, height: screenHeight * 0.4 }}
        >
          <View className="flex-1 bg-gradient-to-t from-black via-black/60 to-black/40">
            {/* Back Button */}
            <TouchableOpacity
              onPress={() => router.back()}
              className="absolute top-12 left-4 z-10 bg-black/20 rounded-full p-2"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

            {/* Saint Title */}
            <View className="absolute bottom-0 p-6 w-full">
              <P className="text-white text-sm mb-2">
                {format(
                  new Date(
                    todayData?.year || 2024,
                    (parseInt(month) || 1) - 1,
                    parseInt(day) || 1
                  ),
                  "MMMM do"
                )}
              </P>
              <P className="text-white text-3xl font-bold mb-2">{mainSaint}</P>
              {todayData?.feast_level_description && (
                <View className="bg-primary/20 self-start rounded-full px-3 py-1 mt-2">
                  <P className="text-white text-sm">
                    {todayData.feast_level_description}
                  </P>
                </View>
              )}
            </View>
          </View>
        </ImageBackground>

        {/* Content Section */}
        <View className="p-6">
          {/* Story Section */}
          {mainStory ? (
            <View className="space-y-4">
              <P className="text-xl font-semibold">Life and Works</P>
              <P className="text-base leading-relaxed">{mainStory}</P>
            </View>
          ) : (
            <P className="text-base italic">
              No detailed story available for this saint.
            </P>
          )}

          {/* Additional Saints Section */}
          {todayData?.saints && todayData.saints.length > 1 && (
            <View className="mt-8 space-y-4">
              <P className="text-xl font-semibold">Also Commemorated</P>
              {todayData.saints.slice(1).map((saint, index) => (
                <View key={index} className="border-l-2 border-primary/30 pl-4">
                  <P className="text-base">{saint}</P>
                </View>
              ))}
            </View>
          )}

          {/* Hymns Section */}
          {hymns.length > 0 && (
            <View className="mt-8 space-y-4">
              <P className="text-xl font-semibold">Hymns</P>
              {hymns.map((hymn, index) => (
                <View key={index} className="space-y-2">
                  <P className="text-base font-medium">{hymn.type}</P>
                  <P className="text-base italic">{hymn.content}</P>
                  {hymn.source && <Muted>Source: {hymn.source}</Muted>}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default SaintOfDayScreen;
