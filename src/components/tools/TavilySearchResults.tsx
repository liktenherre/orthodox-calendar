import React from "react";
import { View, TouchableOpacity, Linking, Platform } from "react-native";
import { P, Small } from "@/components/ui/typography";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Ionicons } from "@expo/vector-icons";

// Define the structure of a search result
interface SearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
  raw_content: string | null;
}

interface TavilySearchResultsProps {
  results: SearchResult[];
  className?: string;
}

export const TavilySearchResults: React.FC<TavilySearchResultsProps> = ({
  results,
  className,
}) => {
  // Function to open URLs
  const handleOpenLink = async (url: string) => {
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    }
  };

  // Function to truncate text
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  if (!results || results.length === 0) {
    return (
      <Card className={cn("w-full", className)}>
        <CardContent className="p-4">
          <View className="flex-row items-center justify-center">
            <Ionicons name="search-outline" size={20} color="#666" />
            <P className="ml-2 text-muted-foreground">
              No search results found
            </P>
          </View>
        </CardContent>
      </Card>
    );
  }

  return (
    <View className={cn("w-full", className)}>
      <View className="mb-2 flex-row items-center">
        <Ionicons name="search" size={16} color="#6366f1" />
        <Small className="ml-1 text-primary font-medium">Search Results</Small>
      </View>

      {results.map((result, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => handleOpenLink(result.url)}
          className="mb-3"
        >
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-3">
              <P className="font-medium text-foreground mb-1">
                {truncateText(result.title, 100)}
              </P>
              <Small className="text-primary mb-2">{result.url}</Small>
              <Small className="text-muted-foreground">
                {truncateText(result.content, 200)}
              </Small>
            </CardContent>
          </Card>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default TavilySearchResults;
