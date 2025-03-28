import React from "react";
import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { P, Small } from "@/components/ui/typography";
import { useThemeColors } from "@/utils/useThemeColors";

interface QuickPrayerItemProps {
  prayer: {
    id: number;
    title: string;
    duration: string;
  };
  onPress: (prayer: QuickPrayerItemProps["prayer"]) => void;
}

const QuickPrayerItem: React.FC<QuickPrayerItemProps> = ({
  prayer,
  onPress,
}) => {
  const colors = useThemeColors();

  return (
    <Pressable
      key={prayer.id}
      className="bg-secondary rounded-xl p-3 mr-2 mb-2 w-[48%] active:scale-95"
      onPress={() => onPress(prayer)}
    >
      <View className="flex-row justify-between items-center">
        <P className="font-medium">{prayer.title}</P>
        <Ionicons name="play-circle-outline" size={20} color={colors.primary} />
      </View>
      <Small className="text-muted-foreground mt-1">{prayer.duration}</Small>
    </Pressable>
  );
};

export default QuickPrayerItem;
