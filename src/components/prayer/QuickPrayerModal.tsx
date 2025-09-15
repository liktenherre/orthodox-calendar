import React, { useState } from "react";
import { View, Modal, Alert, Pressable } from "react-native";
import { useThemeColors } from "@/utils/useThemeColors";
import { P, H3 } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";

// Quick Prayer Modal
const QuickPrayerModal = ({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) => {
  const colors = useThemeColors();
  const [selectedDuration, setSelectedDuration] = useState(300); // 5 minutes default
  const recordPrayerTime = useMutation(api.prayer.recordPrayerTime);

  const durationOptions = [
    { label: "2 minutes", value: 120 },
    { label: "5 minutes", value: 300 },
    { label: "10 minutes", value: 600 },
    { label: "15 minutes", value: 900 },
    { label: "30 minutes", value: 1800 },
  ];

  const handleComplete = async () => {
    try {
      await recordPrayerTime({ duration: selectedDuration });
      Alert.alert(
        "Prayer Recorded",
        `${selectedDuration / 60} minutes of prayer time recorded.`,
      );
      onClose();
    } catch (error) {
      console.error("Error recording prayer time:", error);
      Alert.alert("Error", "Failed to record prayer time");
    }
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
          <H3 className="mb-4 text-center">Record Prayer Time</H3>

          <P className="mb-3">Select duration:</P>
          <View className="flex-row flex-wrap mb-6 gap-2">
            {durationOptions.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => setSelectedDuration(option.value)}
                className={`py-2 px-4 rounded-full active:scale-95 border ${
                  selectedDuration === option.value
                    ? "bg-primary border-primary"
                    : "border-border bg-secondary"
                }`}
              >
                <P
                  className={
                    selectedDuration === option.value
                      ? "text-primary-foreground"
                      : ""
                  }
                >
                  {option.label}
                </P>
              </Pressable>
            ))}
          </View>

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
              <P className="text-primary-foreground">Record Prayer</P>
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default QuickPrayerModal;
