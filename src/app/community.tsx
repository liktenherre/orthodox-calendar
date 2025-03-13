import React from "react";
import { View, Text, TouchableOpacity, ScrollView, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";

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
  return (
    <ScrollView className="flex-1 bg-white">
      {/* Parish Information */}
      <View className="bg-indigo-50 p-4 mb-4">
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-xl font-bold">Your Parish</Text>
          <TouchableOpacity>
            <Ionicons name="settings-outline" size={20} color="#6366f1" />
          </TouchableOpacity>
        </View>
        <View className="bg-white rounded-xl p-4 shadow-sm">
          <Text className="font-bold text-lg">{PARISH_INFO.name}</Text>
          <Text className="text-gray-600 mb-2">{PARISH_INFO.address}</Text>
          <View className="flex-row items-center mb-1">
            <Ionicons
              name="time-outline"
              size={16}
              color="#6366f1"
              style={{ marginRight: 4 }}
            />
            <Text className="text-gray-700">{PARISH_INFO.service}</Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons
              name="calendar-outline"
              size={16}
              color="#6366f1"
              style={{ marginRight: 4 }}
            />
            <Text className="text-gray-700">{PARISH_INFO.nextEvent}</Text>
          </View>
        </View>
      </View>

      {/* Discussion Forum */}
      <View className="px-4 mb-6">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-xl font-bold">Discussion Forum</Text>
          <TouchableOpacity>
            <View className="flex-row items-center">
              <Text className="text-indigo-600 mr-1">View All</Text>
              <Ionicons name="chevron-forward" size={16} color="#6366f1" />
            </View>
          </TouchableOpacity>
        </View>

        {DISCUSSION_TOPICS.map((topic) => (
          <TouchableOpacity key={topic.id} className="mb-3">
            <View className="bg-gray-50 p-3 rounded-xl">
              <Text className="font-medium text-base mb-1">{topic.title}</Text>
              <View className="flex-row justify-between">
                <Text className="text-gray-500 text-xs">
                  <Ionicons
                    name="chatbubble-outline"
                    size={12}
                    color="gray"
                    style={{ marginRight: 2 }}
                  />
                  {topic.replies} replies
                </Text>
                <Text className="text-gray-500 text-xs">
                  <Ionicons
                    name="time-outline"
                    size={12}
                    color="gray"
                    style={{ marginRight: 2 }}
                  />
                  {topic.lastActive}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity className="bg-indigo-600 p-3 rounded-lg flex-row justify-center items-center mt-2">
          <Ionicons
            name="add-circle-outline"
            size={20}
            color="white"
            style={{ marginRight: 8 }}
          />
          <Text className="text-white font-medium">New Discussion</Text>
        </TouchableOpacity>
      </View>

      {/* Prayer Requests */}
      <View className="px-4 mb-6">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-xl font-bold">Prayer Requests</Text>
          <TouchableOpacity>
            <View className="flex-row items-center">
              <Text className="text-indigo-600 mr-1">View All</Text>
              <Ionicons name="chevron-forward" size={16} color="#6366f1" />
            </View>
          </TouchableOpacity>
        </View>

        {PRAYER_REQUESTS.map((request) => (
          <TouchableOpacity key={request.id} className="mb-3">
            <View className="bg-gray-50 p-3 rounded-xl">
              <View className="flex-row justify-between mb-1">
                <Text className="font-medium">{request.name}</Text>
                <Text className="text-gray-500 text-xs">{request.time}</Text>
              </View>
              <Text className="text-gray-700 mb-2">{request.request}</Text>
              <TouchableOpacity>
                <View className="flex-row items-center">
                  <Ionicons name="heart-outline" size={16} color="#6366f1" />
                  <Text className="text-indigo-600 ml-1 text-sm">
                    {request.prayingCount} praying
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity className="bg-indigo-100 p-3 rounded-lg flex-row justify-center items-center mt-2">
          <Ionicons
            name="add-circle-outline"
            size={20}
            color="#6366f1"
            style={{ marginRight: 8 }}
          />
          <Text className="text-indigo-600 font-medium">
            Submit Prayer Request
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default CommunityScreen;
