import React from "react";
import { View, Modal } from "react-native";
import { useThemeColors } from "@/utils/useThemeColors";
import { P, H3 } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Ionicons } from "@expo/vector-icons";

// Quick Prayer Modal
const QuickPrayerModal = ({
  prayer,
  visible,
  onClose,
  onComplete,
}: {
  prayer: { id: number; title: string; duration: string };
  visible: boolean;
  onClose: () => void;
  onComplete: (duration: number) => void;
}) => {
  const colors = useThemeColors(); // Note: Need to check if this is still needed or can be passed

  // Convert duration string to seconds
  const getDurationInSeconds = (durationStr: string) => {
    if (durationStr.includes("min")) {
      return parseInt(durationStr) * 60;
    } else if (durationStr.includes("sec")) {
      return parseInt(durationStr);
    }
    return 60; // Default to 1 minute
  };

  const handleComplete = () => {
    onComplete(getDurationInSeconds(prayer.duration));
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="w-[90%] bg-card rounded-xl p-6">
          <H3 className="mb-2 text-center">{prayer.title}</H3>
          <P className="text-muted-foreground text-center mb-4">
            Duration: {prayer.duration}
          </P>

          <View className="flex-row justify-center gap-2">
            <Button variant="outline" onPress={onClose}>
              <Ionicons
                name="close-circle-outline"
                size={18}
                color={colors.foreground}
                className="mr-2"
              />
              <P>Cancel</P>
            </Button>
            <Button variant="default" onPress={handleComplete}>
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color={colors.primaryForeground}
                className="mr-2"
              />
              <P className="text-primary-foreground">Complete</P>
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default QuickPrayerModal;
