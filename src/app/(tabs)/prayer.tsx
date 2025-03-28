import React, { useState, useEffect, useRef } from "react";
import { View, Pressable, Modal, TextInput, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/utils/useThemeColors";
import ScreenLayout from "@/components/ScreenLayout";
import { ContentCard } from "@/components/ContentCard";
import ActionButton from "@/components/ActionButton";
import { P, Small, H3 } from "@/components/ui/typography";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/utils/trpc";
import { useFocusEffect } from "@react-navigation/native";
import PrayerTimer from "@/components/prayer/PrayerTimer";
import AddPrayerGoalModal from "@/components/prayer/AddPrayerGoalModal";
import QuickPrayerModal from "@/components/prayer/QuickPrayerModal";
import PrayerGoalItem from "@/components/prayer/PrayerGoalItem";
import QuickPrayerItem from "@/components/prayer/QuickPrayerItem";

const PrayerScreen = () => {
  const colors = useThemeColors();
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [activeQuickPrayer, setActiveQuickPrayer] = useState<{
    id: number;
    title: string;
    duration: string;
  } | null>(null);
  const [showTimer, setShowTimer] = useState(false);

  // TRPC hooks
  const goalsQuery = trpc.getPrayerGoals.useQuery();
  const goals = goalsQuery.data || [];
  const addGoal = trpc.addPrayerGoal.useMutation();
  const completeGoal = trpc.completePrayerGoal.useMutation();
  const recordTime = trpc.recordPrayerTime.useMutation();
  const deleteGoal = trpc.deletePrayerGoal.useMutation();

  // Refetch goals on screen focus
  useFocusEffect(
    React.useCallback(() => {
      goalsQuery.refetch();
    }, [goalsQuery])
  );

  // Sample prayers
  const QUICK_PRAYERS = [
    { id: 1, title: "Lord's Prayer", duration: "1 min" },
    { id: 2, title: "Trisagion Prayers", duration: "2 min" },
    { id: 3, title: "Prayer Before Meals", duration: "30 sec" },
    { id: 4, title: "Prayer to the Theotokos", duration: "1 min" },
  ];

  // Handle adding a new prayer goal
  const handleAddGoal = async (name: string, goal: string) => {
    try {
      await addGoal.mutateAsync({ name, goal });
      goalsQuery.refetch();
    } catch (error) {
      console.error("Error adding goal:", error);
      Alert.alert("Error", "Failed to add prayer goal");
    }
  };

  // Handle toggling completion of a prayer goal
  const handleToggleCompletion = async (
    goalId: string,
    currentState: boolean
  ) => {
    try {
      await completeGoal.mutateAsync({ goalId, completed: !currentState });
      goalsQuery.refetch();
    } catch (error) {
      console.error("Error toggling completion:", error);
      Alert.alert("Error", "Failed to update prayer goal");
    }
  };

  // Handle completing a prayer
  const handleCompletePrayer = async (duration: number) => {
    try {
      await recordTime.mutateAsync({ duration });
      Alert.alert("Prayer Recorded", "Your prayer time has been recorded.");
      goalsQuery.refetch();
    } catch (error) {
      console.error("Error recording prayer time:", error);
      Alert.alert("Error", "Failed to record prayer time");
    }
  };

  // Handle completing a quick prayer
  const handleQuickPrayerComplete = async (duration: number) => {
    try {
      await recordTime.mutateAsync({ duration });
      goalsQuery.refetch();
    } catch (error) {
      console.error("Error completing quick prayer:", error);
      Alert.alert("Error", "Failed to record quick prayer");
    }
  };

  // Calculate total streak
  const getTotalStreak = () => {
    if (!goals || goals.length === 0) return 0;

    // For simplicity, use the highest streak
    return Math.max(...goals.map((goal) => goal.streak));
  };

  // Custom header content for the Prayer screen
  const headerContent = (
    <View className="items-center">
      <P className="text-primary-foreground text-lg font-semibold mb-1">
        Prayer Tracker
      </P>
      <P className="text-primary-foreground text-3xl font-bold mb-2">
        {getTotalStreak()}
      </P>
      <P className="text-primary-foreground text-base opacity-80">Day streak</P>
    </View>
  );

  return (
    <ScreenLayout showHeaderGradient headerContent={headerContent}>
      {/* Prayer Goals Section */}
      <View className="mb-6">
        <View className="flex-row justify-between items-center mb-4">
          <H3>Prayer Goals</H3>
          <Pressable
            className="flex-row items-center active:scale-95"
            onPress={() => setAddModalVisible(true)}
          >
            <P className="text-primary mr-1">Add New</P>
            <Ionicons
              name="add-circle-outline"
              size={20}
              color={colors.primary}
            />
          </Pressable>
        </View>

        {goals.length > 0 ? (
          goals.map((prayer) => (
            <PrayerGoalItem
              key={prayer.id}
              prayer={prayer}
              onToggleCompletion={handleToggleCompletion}
            />
          ))
        ) : (
          <Card className="p-3 mb-3">
            <CardContent className="p-0 items-center">
              <P className="text-center mb-2">No prayer goals yet</P>
              <Button
                variant="outline"
                onPress={() => setAddModalVisible(true)}
              >
                Add Your First Prayer Goal
              </Button>
            </CardContent>
          </Card>
        )}
      </View>

      {/* Quick Prayers Section */}
      <View className="mb-6">
        <H3 className="mb-4">Quick Prayers</H3>
        <View className="flex-row flex-wrap">
          {QUICK_PRAYERS.map((prayer) => (
            <QuickPrayerItem
              key={prayer.id}
              prayer={prayer}
              onPress={setActiveQuickPrayer}
            />
          ))}
        </View>
      </View>

      {/* Prayer Timer */}
      <ContentCard
        title="Prayer Timer"
        icon="timer-outline"
        actionIcon={showTimer ? "chevron-up" : "chevron-down"}
        onActionPress={() => setShowTimer(!showTimer)}
      >
        {showTimer ? (
          <PrayerTimer onComplete={handleCompletePrayer} />
        ) : (
          <>
            <ActionButton
              label="Start Timer"
              icon="timer-outline"
              onPress={() => setShowTimer(true)}
              className="mt-2"
            />
            <Small className="text-muted-foreground text-center mt-2">
              Track your prayer time
            </Small>
          </>
        )}
      </ContentCard>

      {/* Add Prayer Goal Modal */}
      <AddPrayerGoalModal
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
        onAdd={handleAddGoal}
      />

      {/* Quick Prayer Modal */}
      {activeQuickPrayer && (
        <QuickPrayerModal
          prayer={activeQuickPrayer}
          visible={!!activeQuickPrayer}
          onClose={() => setActiveQuickPrayer(null)}
          onComplete={handleQuickPrayerComplete}
        />
      )}
    </ScreenLayout>
  );
};

export default PrayerScreen;
