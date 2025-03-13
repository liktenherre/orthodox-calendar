import React from "react";
import { View, TouchableOpacity, Linking } from "react-native";
import { P, Small } from "@/components/ui/typography";
import { Card, CardContent } from "@/components/ui/card";
import { Ionicons } from "@expo/vector-icons";
import { cn } from "@/lib/utils";
import { SearchResult } from "@/utils/parseToolResponses";

interface TavilySearchCardProps {
  result: SearchResult;
  index: number;
  className?: string;
}

export const TavilySearchCard: React.FC<TavilySearchCardProps> = ({
  result,
  index,
  className,
}) => {
  // Function to open URLs
  const handleOpenLink = async () => {
    const canOpen = await Linking.canOpenURL(result.url);
    if (canOpen) {
      await Linking.openURL(result.url);
    }
  };

  // Function to truncate text
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Extract domain from URL
  const getDomain = (url: string) => {
    try {
      const domain = new URL(url).hostname.replace("www.", "");
      return domain;
    } catch (error) {
      return url;
    }
  };

  return (
    <TouchableOpacity
      onPress={handleOpenLink}
      className={cn("mb-3", className)}
    >
      <Card className="border-l-4 border-l-primary">
        <CardContent className="p-3">
          <View className="flex-row items-center mb-1">
            <View className="w-6 h-6 bg-primary rounded-full items-center justify-center mr-2">
              <Small className="text-primary-foreground font-bold">
                {index + 1}
              </Small>
            </View>
            <P className="font-medium text-foreground flex-1">
              {truncateText(result.title, 80)}
            </P>
          </View>

          <View className="flex-row items-center mb-2">
            <Ionicons name="link-outline" size={12} color="#6366f1" />
            <Small className="text-primary ml-1">{getDomain(result.url)}</Small>
          </View>

          <Small className="text-muted-foreground">
            {truncateText(result.content, 180)}
          </Small>

          <View className="flex-row items-center justify-end mt-2">
            <TouchableOpacity
              onPress={handleOpenLink}
              className="flex-row items-center"
            >
              <Small className="text-primary mr-1">Visit</Small>
              <Ionicons name="open-outline" size={14} color="#6366f1" />
            </TouchableOpacity>
          </View>
        </CardContent>
      </Card>
    </TouchableOpacity>
  );
};

export default TavilySearchCard;
