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
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useThemeColors } from "@/utils/useThemeColors";
import { Ionicons } from "@expo/vector-icons";
import React, { useState, Suspense } from "react";
import { Alert, Pressable, View, ActivityIndicator } from "react-native";

// Helper component to handle data fetching
const PrayerGoalsList = () => {
  const goals = useQuery(api.prayer.getPrayerGoals) || [];
  const completeGoal = useMutation(api.prayer.completePrayerGoal);

  // Handle toggling completion of a prayer goal
  const handleToggleCompletion = async (
    goalId: string,
    currentState: boolean,
  ) => {
    try {
      await completeGoal({
        goalId: goalId as any,
        completed: !currentState,
      });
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

  return (
    <View className="gap-3">
      {goals.map((goal) => (
        <PrayerGoalItem
          key={goal._id}
          goal={goal}
          onToggleCompletion={handleToggleCompletion}
        />
      ))}
    </View>
  );
};

const PrayerScreen = () => {
  const { foreground } = useThemeColors();
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [showQuickPrayerModal, setShowQuickPrayerModal] = useState(false);

  return (
    <ScreenLayout>
      <View className="flex-1 px-4 py-2">
        {/* Header */}
        <View className="mb-6">
          <H3 className="text-center mb-2">Prayer Tracker</H3>
          <P className="text-center text-muted-foreground">
            Track your prayer goals and habits
          </P>
        </View>

        {/* Prayer Timer */}
        <ContentCard title="Prayer Timer" icon="time-outline" className="mb-6">
          <PrayerTimer />
        </ContentCard>

        {/* Quick Prayer Actions */}
        <ContentCard
          title="Quick Actions"
          icon="flash-outline"
          className="mb-6"
        >
          <View className="flex-row gap-3">
            <QuickPrayerItem
              title="Morning Prayer"
              icon="sunny-outline"
              onPress={() => setShowQuickPrayerModal(true)}
            />
            <QuickPrayerItem
              title="Evening Prayer"
              icon="moon-outline"
              onPress={() => setShowQuickPrayerModal(true)}
            />
            <QuickPrayerItem
              title="Meal Prayer"
              icon="restaurant-outline"
              onPress={() => setShowQuickPrayerModal(true)}
            />
          </View>
        </ContentCard>

        {/* Prayer Goals */}
        <ContentCard
          title="Prayer Goals"
          icon="flag-outline"
          className="mb-6"
          rightComponent={
            <ActionButton
              icon="add"
              onPress={() => setShowAddGoalModal(true)}
              size="sm"
            />
          }
        >
          <Suspense
            fallback={
              <View className="items-center py-4">
                <ActivityIndicator size="small" color={foreground} />
                <P className="text-muted-foreground mt-2">Loading goals...</P>
              </View>
            }
          >
            <PrayerGoalsList />
          </Suspense>
        </ContentCard>

        {/* Add Goal Modal */}
        <AddPrayerGoalModal
          visible={showAddGoalModal}
          onClose={() => setShowAddGoalModal(false)}
        />

        {/* Quick Prayer Modal */}
        <QuickPrayerModal
          visible={showQuickPrayerModal}
          onClose={() => setShowQuickPrayerModal(false)}
        />
      </View>
    </ScreenLayout>
  );
};

export default PrayerScreen;
