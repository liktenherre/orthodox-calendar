import React, { useState } from "react";
import { View, Modal, TextInput, Pressable, Alert } from "react-native";
import { useThemeColors } from "@/utils/useThemeColors";
import { P, H3 } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";

// Modal for adding a new prayer goal
const AddPrayerGoalModal = ({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) => {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("Daily");
  const colors = useThemeColors();
  const addGoal = useMutation(api.prayer.addPrayerGoal);

  const goalOptions = ["Daily", "Weekly", "Monthly", "Custom"];

  const handleAdd = async () => {
    if (name.trim() === "") {
      Alert.alert("Error", "Please enter a prayer name");
      return;
    }

    try {
      await addGoal({ name: name.trim(), goal });
      setName("");
      setGoal("Daily");
      onClose();
    } catch (error) {
      console.error("Error adding prayer goal:", error);
      Alert.alert("Error", "Failed to add prayer goal");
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
          <H3 className="mb-4 text-center">Add Prayer Goal</H3>

          <P className="mb-2">Prayer Name</P>
          <TextInput
            placeholder="Enter prayer name"
            value={name}
            onChangeText={setName}
            className="mb-4 p-3 rounded-md bg-secondary border border-border text-foreground"
            placeholderTextColor={colors.mutedForeground}
            style={{ color: colors.foreground }}
          />

          <P className="mb-2">Frequency</P>
          <View className="flex-row flex-wrap mb-6 gap-2">
            {goalOptions.map((option) => (
              <Pressable
                key={option}
                onPress={() => setGoal(option)}
                className={`py-2 px-4 rounded-full active:scale-95 border ${
                  goal === option
                    ? "bg-primary border-primary"
                    : "border-border bg-secondary"
                }`}
              >
                <P className={goal === option ? "text-primary-foreground" : ""}>
                  {option}
                </P>
              </Pressable>
            ))}
          </View>

          <View className="flex-row justify-end gap-2">
            <Button variant="outline" onPress={onClose}>
              <Ionicons
                name="close-circle-outline"
                size={18}
                color={colors.foreground}
                className="mr-2"
              />
              <P>Cancel</P>
            </Button>
            <Button variant="default" onPress={handleAdd}>
              <Ionicons
                name="add-circle-outline"
                size={18}
                color={colors.primaryForeground}
                className="mr-2"
              />
              <P className="text-primary-foreground">Add Prayer</P>
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default AddPrayerGoalModal;
