import React from "react";
import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { P, Small } from "@/components/ui/typography";
import { useThemeColors } from "@/utils/useThemeColors";

interface QuickPrayerItemProps {
  title: string;
  icon: string;
  onPress: () => void;
}

const QuickPrayerItem: React.FC<QuickPrayerItemProps> = ({
  title,
  icon,
  onPress,
}) => {
  const colors = useThemeColors();

  return (
    <Pressable
      className="bg-secondary rounded-xl p-3 mr-2 mb-2 w-[48%] active:scale-95"
      onPress={onPress}
    >
      <View className="flex-row justify-between items-center">
        <P className="font-medium">{title}</P>
        <Ionicons name={icon as any} size={20} color={colors.primary} />
      </View>
    </Pressable>
  );
};

export default QuickPrayerItem;
