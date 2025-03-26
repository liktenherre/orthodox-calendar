import React from "react";
import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/utils/useThemeColors";
import ScreenLayout from "@/components/ScreenLayout";
import { ContentCard } from "@/components/ContentCard";
import ActionButton from "@/components/ActionButton";
import { P, Small, H3 } from "@/components/ui/typography";
import { Card, CardContent } from "@/components/ui/card";

// Placeholder prayer data
const PRAYER_GOALS = [
  { id: 1, name: "Morning Prayers", goal: "Daily", streak: 5, completed: true },
  {
    id: 2,
    name: "Evening Prayers",
    goal: "Daily",
    streak: 3,
    completed: false,
  },
  { id: 3, name: "Jesus Prayer", goal: "100/day", streak: 7, completed: true },
  { id: 4, name: "Akathist", goal: "Weekly", streak: 2, completed: false },
];

// Sample prayers
const QUICK_PRAYERS = [
  { id: 1, title: "Lord's Prayer", duration: "1 min" },
  { id: 2, title: "Trisagion Prayers", duration: "2 min" },
  { id: 3, title: "Prayer Before Meals", duration: "30 sec" },
  { id: 4, title: "Prayer to the Theotokos", duration: "1 min" },
];

const PrayerScreen = () => {
  const colors = useThemeColors();

  // Custom header content for the Prayer screen
  const headerContent = (
    <View className="items-center">
      <P className="text-primary-foreground text-lg font-semibold mb-1">
        Prayer Tracker
      </P>
      <P className="text-primary-foreground text-3xl font-bold mb-2">5</P>
      <P className="text-primary-foreground text-base opacity-80">Day streak</P>
    </View>
  );

  return (
    <ScreenLayout showHeaderGradient headerContent={headerContent}>
      {/* Prayer Goals Section */}
      <View className="mb-6">
        <View className="flex-row justify-between items-center mb-4">
          <H3>Prayer Goals</H3>
          <Pressable className="flex-row items-center active:scale-95">
            <P className="text-primary mr-1">Add New</P>
            <Ionicons
              name="add-circle-outline"
              size={20}
              color={colors.primary}
            />
          </Pressable>
        </View>

        {PRAYER_GOALS.map((prayer) => (
          <Pressable key={prayer.id} className="mb-3 active:scale-95">
            <Card className="p-3">
              <CardContent className="p-0 flex-row justify-between items-center">
                <View>
                  <P className="font-semibold">{prayer.name}</P>
                  <Small className="text-muted-foreground">
                    Goal: {prayer.goal}
                  </Small>
                </View>
                <View className="flex-row items-center">
                  <View className="mr-3">
                    <Small className="text-muted-foreground">Streak</Small>
                    <P className="font-bold text-center">{prayer.streak}</P>
                  </View>
                  <Pressable className="active:scale-95">
                    {prayer.completed ? (
                      <View className="bg-green-100 p-2 rounded-full">
                        <Ionicons
                          name="checkmark-circle"
                          size={24}
                          color="green"
                        />
                      </View>
                    ) : (
                      <View className="bg-secondary p-2 rounded-full">
                        <Ionicons
                          name="checkmark-circle-outline"
                          size={24}
                          color={colors.primary}
                        />
                      </View>
                    )}
                  </Pressable>
                </View>
              </CardContent>
            </Card>
          </Pressable>
        ))}
      </View>

      {/* Quick Prayers Section */}
      <View className="mb-6">
        <H3 className="mb-4">Quick Prayers</H3>
        <View className="flex-row flex-wrap">
          {QUICK_PRAYERS.map((prayer) => (
            <Pressable
              key={prayer.id}
              className="bg-secondary rounded-xl p-3 mr-2 mb-2 w-[48%] active:scale-95"
            >
              <View className="flex-row justify-between items-center">
                <P className="font-medium">{prayer.title}</P>
                <Ionicons
                  name="play-circle-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>
              <Small className="text-muted-foreground mt-1">
                {prayer.duration}
              </Small>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Prayer Timer */}
      <ContentCard title="Prayer Timer" icon="timer-outline">
        <ActionButton
          label="Start Timer"
          icon="timer-outline"
          onPress={() => {}}
          className="mt-2"
        />
        <Small className="text-muted-foreground text-center mt-2">
          Track your prayer time
        </Small>
      </ContentCard>
    </ScreenLayout>
  );
};

export default PrayerScreen;
