import ActionButton from "@/components/ActionButton";
import { ContentCard } from "@/components/ContentCard";
import AddPrayerGoalModal from "@/components/prayer/AddPrayerGoalModal";
import PrayerGoalItem from "@/components/prayer/PrayerGoalItem";
import PrayerTimer from "@/components/prayer/PrayerTimer";
import QuickPrayerItem from "@/components/prayer/QuickPrayerItem";
import QuickPrayerModal from "@/components/prayer/QuickPrayerModal";
import ScreenLayout from "@/components/ScreenLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { H3, P, Small } from "@/components/ui/typography";
import { trpc } from "@/utils/trpc";
import { useThemeColors } from "@/utils/useThemeColors";
import { Ionicons } from "@expo/vector-icons";
import React, { useState, Suspense } from "react";
import { Alert, Pressable, View, ActivityIndicator } from "react-native";

// Helper component to handle Suspense data fetching
const PrayerGoalsList = () => {
  const [goalsData] = trpc.getPrayerGoals.useSuspenseQuery();
  const utils = trpc.useUtils();
  const goals = goalsData || [];

  // Define mutation without onSuccess in hook options
  const completeGoal = trpc.completePrayerGoal.useMutation();

  // Handle toggling completion of a prayer goal
  const handleToggleCompletion = async (
    goalId: string,
    currentState: boolean
  ) => {
    try {
      // Call mutateAsync with variables and the onSuccess callback
      await completeGoal.mutateAsync(
        { goalId: goalId, completed: !currentState },
        {
          onSuccess: () => {
            utils.getPrayerGoals.invalidate();
          },
        }
      );
    } catch (error) {
      console.error("Error toggling completion:", error);
      Alert.alert("Error", "Failed to update prayer goal");
    }
  };

  if (goals.length === 0) {
    return (
      <Card className="p-3 mb-3">
        <CardContent className="p-0 items-center">
          <P className="text-center mb-2">No prayer goals yet</P>
          <P className="text-center text-muted-foreground">
            Use "Add New" above.
          </P>
        </CardContent>
      </Card>
    );
  }

  // Now, safely map over the goals
  return (
    <>
      {goals.map((prayer) => (
        <PrayerGoalItem
          key={prayer.id}
          // Ensure the prayer object matches the expected props
          // If the backend returns optional fields, provide defaults or adjust PrayerGoalItemProps
          prayer={{
            id: prayer.id ?? "", // Provide default empty string if id is optional
            name: prayer.name ?? "Unnamed Goal", // Provide default name
            goal: prayer.goal ?? "Default Goal", // Provide default goal
            streak: prayer.streak ?? 0, // Provide default streak
            completed: prayer.completed ?? false, // Provide default completed status
          }}
          onToggleCompletion={handleToggleCompletion}
          // Pass delete handler later
        />
      ))}
    </>
  );
};

const PrayerScreen = () => {
  const colors = useThemeColors();
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [quickPrayerModalVisible, setQuickPrayerModalVisible] = useState(false);
  const [activeQuickPrayer, setActiveQuickPrayer] = useState<{
    id: number;
    title: string;
    duration: string;
  } | null>(null);
  const [showTimer, setShowTimer] = useState(false);

  // TRPC hooks (Mutations remain here, Query moved to PrayerGoalsList)
  const utils = trpc.useUtils();

  // Get utils instance - can be defined once
  const utilsInstance = trpc.useUtils();

  // Define mutation without onSuccess in hook options
  const addGoal = trpc.addPrayerGoal.useMutation();

  const recordTime = trpc.recordPrayerTime.useMutation();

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
      // Call mutateAsync with variables and the onSuccess callback
      await addGoal.mutateAsync(
        { name: name, goal: goal },
        {
          onSuccess: () => {
            utils.getPrayerGoals.invalidate();
          },
        }
      );
    } catch (error) {
      console.error("Error adding goal:", error);
      Alert.alert("Error", "Failed to add prayer goal");
    }
  };

  // Handle completing a prayer
  const handleCompletePrayer = async (duration: number) => {
    try {
      await recordTime.mutateAsync({ duration });
      Alert.alert("Prayer Recorded", "Your prayer time has been recorded.");
    } catch (error) {
      console.error("Error recording prayer time:", error);
      Alert.alert("Error", "Failed to record prayer time");
    }
  };

  // Handle completing a quick prayer
  const handleQuickPrayerComplete = async (duration: number) => {
    try {
      await recordTime.mutateAsync({ duration });
    } catch (error) {
      console.error("Error completing quick prayer:", error);
      Alert.alert("Error", "Failed to record quick prayer");
    }
  };

  // Calculate total streak - needs data from Suspense component
  // This needs rethinking with Suspense. We might need another query or pass data down.
  // For now, let's just show a placeholder in the header.
  const getTotalStreak = () => {
    return "..."; // Placeholder until we refactor streak display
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

        {/* Wrap the list in Suspense */}
        <Suspense
          fallback={
            <View className="flex-row justify-center items-center p-4">
              <ActivityIndicator size="small" color={colors.primary} />
              <P className="ml-2 text-muted-foreground">Loading goals...</P>
            </View>
          }
        >
          <PrayerGoalsList />
        </Suspense>
      </View>

      {/* Quick Prayers Section */}
      <View className="mb-6">
        <H3 className="mb-4">Quick Prayers</H3>
        <View className="flex-row flex-wrap">
          {QUICK_PRAYERS.map((prayer) => (
            <QuickPrayerItem
              key={prayer.id}
              prayer={prayer}
              onPress={(p) => {
                setActiveQuickPrayer(p);
                setQuickPrayerModalVisible(true);
              }}
            />
          ))}
        </View>
      </View>

      {/* Prayer Timer */}
      {showTimer ? (
        <ContentCard
          title="Prayer Timer"
          icon="timer-outline"
          actionIcon="chevron-up"
          onActionPress={() => setShowTimer(false)}
        >
          <PrayerTimer
            key={showTimer ? "timer-visible" : "timer-hidden"}
            onComplete={handleCompletePrayer}
          />
        </ContentCard>
      ) : (
        <ContentCard
          title="Prayer Timer"
          icon="timer-outline"
          actionIcon="chevron-down"
          onActionPress={() => setShowTimer(true)}
        >
          <ActionButton
            label="Start Timer"
            icon="timer-outline"
            onPress={() => setShowTimer(true)}
            className="mt-2"
          />
          <Small className="text-muted-foreground text-center mt-2">
            Track your focused prayer time
          </Small>
        </ContentCard>
      )}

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
          visible={quickPrayerModalVisible}
          onClose={() => {
            setActiveQuickPrayer(null);
            setQuickPrayerModalVisible(false);
          }}
          onComplete={handleQuickPrayerComplete}
        />
      )}
    </ScreenLayout>
  );
};

export default PrayerScreen;
