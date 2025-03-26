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

const FastingIcon = ({ type }: { type: string }) => {
  // Map fasting levels to icons and colors
  const getFastingInfo = (fastLevel: string) => {
    const levels: Record<
      string,
      { icon: keyof typeof Ionicons.glyphMap; color: string }
    > = {
      "Strict Fast": { icon: "close-circle", color: "text-red-500" },
      Fast: { icon: "remove-circle", color: "text-orange-500" },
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
      <P className={`text-white text-sm ${color}`}>{type}</P>
    </View>
  );
};

const SaintOfDayScreen = () => {
  const { month, day, imageUrl, saint, story, feastLevel, readings } =
    useLocalSearchParams<{
      month: string;
      day: string;
      imageUrl: string;
      saint: string;
      story: string;
      feastLevel: string;
      readings: string;
    }>();

  const router = useRouter();
  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;

  const parsedReadings = React.useMemo(() => {
    try {
      return JSON.parse(readings || "[]");
    } catch {
      return [];
    }
  }, [readings]);

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="light-content" />
      <ScrollView className="flex-1" bounces={false}>
        {/* Hero Image Section */}
        <ImageBackground
          source={{ uri: imageUrl }}
          className="w-full"
          style={{ width: screenWidth, height: screenHeight * 0.5 }}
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
            <View className="absolute bottom-0 p-6 w-full space-y-4">
              <P className="text-white text-sm">
                {format(
                  new Date(2024, parseInt(month) - 1, parseInt(day)),
                  "MMMM do"
                )}
              </P>
              <P className="text-white text-3xl font-bold">{saint}</P>

              {/* Feast Level Info */}
              {feastLevel && (
                <View className="flex-row items-center space-x-2 bg-primary/20 self-start rounded-full px-3 py-1">
                  <Ionicons name="star" size={16} color="white" />
                  <P className="text-white text-sm">{feastLevel}</P>
                </View>
              )}
            </View>
          </View>
        </ImageBackground>

        {/* Content Section */}
        <View className="p-6">
          {/* Story Section */}
          {story ? (
            <View className="space-y-4">
              <View className="flex-row items-center space-x-2">
                <Ionicons name="book-outline" size={24} color="white" />
                <P className="text-xl font-semibold">Life and Works</P>
              </View>
              <P className="text-base leading-relaxed">{story}</P>
            </View>
          ) : (
            <P className="text-base italic">
              No detailed story available for this saint.
            </P>
          )}

          {/* Readings Section */}
          {parsedReadings.length > 0 && (
            <View className="mt-8 space-y-4">
              <View className="flex-row items-center space-x-2">
                <Ionicons name="library-outline" size={24} color="white" />
                <P className="text-xl font-semibold">Scripture Readings</P>
              </View>
              {parsedReadings.map((reading: any, index: number) => (
                <View
                  key={index}
                  className="space-y-2 border-l-2 border-primary/30 pl-4"
                >
                  <P className="text-base font-medium">{reading.display}</P>
                  {reading.passage?.[0]?.content && (
                    <P className="text-base italic">
                      "{reading.passage[0].content}"
                    </P>
                  )}
                  <Muted>{reading.source}</Muted>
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
