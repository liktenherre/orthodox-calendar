import React from "react";
import { View, Text, TouchableOpacity, ScrollView, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/utils/useThemeColors";

// Placeholder data
const DISCUSSION_TOPICS = [
  {
    id: 1,
    title: "Understanding the Divine Liturgy",
    replies: 24,
    lastActive: "2 hours ago",
  },
  {
    id: 2,
    title: "Fasting during illness - advice needed",
    replies: 18,
    lastActive: "5 hours ago",
  },
  {
    id: 3,
    title: "Resources for teaching children about saints",
    replies: 12,
    lastActive: "1 day ago",
  },
  {
    id: 4,
    title: "Prayer rule for beginners",
    replies: 31,
    lastActive: "2 days ago",
  },
];

const PRAYER_REQUESTS = [
  {
    id: 1,
    name: "John D.",
    request: "Please pray for my mother's health",
    time: "1 hour ago",
    prayingCount: 12,
  },
  {
    id: 2,
    name: "Maria K.",
    request: "Prayers for my upcoming exam",
    time: "3 hours ago",
    prayingCount: 8,
  },
  {
    id: 3,
    name: "Fr. Thomas",
    request: "For the healing of our parish members",
    time: "1 day ago",
    prayingCount: 24,
  },
];

const PARISH_INFO = {
  name: "St. Nicholas Orthodox Church",
  address: "123 Divine Ave, Cityville",
  service: "Divine Liturgy at 10:00 AM (Sunday)",
  nextEvent: "Vespers - Saturday, 5:00 PM",
};

const CommunityScreen = () => {
  const colors = useThemeColors();

  return (
    <ScrollView className="flex-1 bg-background">
      {/* Parish Information */}
      <View className="bg-secondary p-4 mb-4">
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-xl font-bold text-foreground">Your Parish</Text>
          <TouchableOpacity>
            <Ionicons
              name="settings-outline"
              size={20}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>
        <View className="bg-background rounded-xl p-4 shadow-sm">
          <Text className="font-bold text-lg text-foreground">
            {PARISH_INFO.name}
          </Text>
          <Text className="text-muted-foreground mb-2">
            {PARISH_INFO.address}
          </Text>
          <View className="flex-row items-center mb-1">
            <Ionicons
              name="time-outline"
              size={16}
              color={colors.primary}
              style={{ marginRight: 4 }}
            />
            <Text className="text-foreground">{PARISH_INFO.service}</Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons
              name="calendar-outline"
              size={16}
              color={colors.primary}
              style={{ marginRight: 4 }}
            />
            <Text className="text-foreground">{PARISH_INFO.nextEvent}</Text>
          </View>
        </View>
      </View>

      {/* Discussion Forum */}
      <View className="px-4 mb-6">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-xl font-bold text-foreground">
            Discussion Forum
          </Text>
          <TouchableOpacity>
            <View className="flex-row items-center">
              <Text className="text-primary mr-1">View All</Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.primary}
              />
            </View>
          </TouchableOpacity>
        </View>

        {DISCUSSION_TOPICS.map((topic) => (
          <TouchableOpacity key={topic.id} className="mb-3">
            <View className="bg-muted p-3 rounded-xl">
              <Text className="font-medium text-base mb-1 text-foreground">
                {topic.title}
              </Text>
              <View className="flex-row justify-between">
                <Text className="text-muted-foreground text-xs">
                  <Ionicons
                    name="chatbubble-outline"
                    size={12}
                    color={colors.mutedForeground}
                    style={{ marginRight: 2 }}
                  />
                  {topic.replies} replies
                </Text>
                <Text className="text-muted-foreground text-xs">
                  <Ionicons
                    name="time-outline"
                    size={12}
                    color={colors.mutedForeground}
                    style={{ marginRight: 2 }}
                  />
                  {topic.lastActive}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity className="bg-primary p-3 rounded-lg flex-row justify-center items-center mt-2">
          <Ionicons
            name="add-circle-outline"
            size={20}
            color="white"
            style={{ marginRight: 8 }}
          />
          <Text className="text-primary-foreground font-medium">
            New Discussion
          </Text>
        </TouchableOpacity>
      </View>

      {/* Prayer Requests */}
      <View className="px-4 mb-6">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-xl font-bold text-foreground">
            Prayer Requests
          </Text>
          <TouchableOpacity>
            <View className="flex-row items-center">
              <Text className="text-primary mr-1">View All</Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.primary}
              />
            </View>
          </TouchableOpacity>
        </View>

        {PRAYER_REQUESTS.map((request) => (
          <TouchableOpacity key={request.id} className="mb-3">
            <View className="bg-muted p-3 rounded-xl">
              <View className="flex-row justify-between mb-1">
                <Text className="font-medium text-foreground">
                  {request.name}
                </Text>
                <Text className="text-muted-foreground text-xs">
                  {request.time}
                </Text>
              </View>
              <Text className="text-foreground mb-2">{request.request}</Text>
              <TouchableOpacity>
                <View className="flex-row items-center">
                  <Ionicons
                    name="heart-outline"
                    size={16}
                    color={colors.primary}
                  />
                  <Text className="text-primary ml-1 text-sm">
                    {request.prayingCount} praying
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity className="bg-secondary p-3 rounded-lg flex-row justify-center items-center mt-2">
          <Ionicons
            name="add-circle-outline"
            size={20}
            color={colors.primary}
            style={{ marginRight: 8 }}
          />
          <Text className="text-primary font-medium">
            Submit Prayer Request
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default CommunityScreen;
