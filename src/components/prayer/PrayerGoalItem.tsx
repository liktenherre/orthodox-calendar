import React from "react";
import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card, CardContent } from "@/components/ui/card";
import { P, Small } from "@/components/ui/typography";
import { useThemeColors } from "@/utils/useThemeColors";

interface PrayerGoalItemProps {
  prayer: {
    id: string;
    name: string;
    goal: string;
    streak: number;
    completed: boolean;
  };
  onToggleCompletion: (goalId: string, currentState: boolean) => void;
}

const PrayerGoalItem: React.FC<PrayerGoalItemProps> = ({
  prayer,
  onToggleCompletion,
}) => {
  const colors = useThemeColors();

  return (
    <Pressable
      key={prayer.id}
      className="mb-3 active:scale-95"
      onPress={() => onToggleCompletion(prayer.id, prayer.completed)}
    >
      <Card className="p-3">
        <CardContent className="p-0 flex-row justify-between items-center">
          <View className="flex-1">
            <P className="font-semibold">{prayer.name}</P>
            <Small className="text-muted-foreground">Goal: {prayer.goal}</Small>
          </View>
          <View className="flex-row items-center">
            <View className="mr-3">
              <Small className="text-muted-foreground">Streak</Small>
              <P className="font-bold text-center">{prayer.streak}</P>
            </View>
            {prayer.completed ? (
              <View className="bg-primary p-2 rounded-full">
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={colors.primaryForeground}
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
          </View>
        </CardContent>
      </Card>
    </Pressable>
  );
};

export default PrayerGoalItem;
