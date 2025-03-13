import React from "react";
import { View, ScrollView } from "react-native";
import { Small } from "@/components/ui/typography";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Ionicons } from "@expo/vector-icons";
import { SearchResult } from "@/utils/parseToolResponses";
import TavilySearchCard from "./TavilySearchCard";

interface TavilySearchResultsProps {
  results: SearchResult[];
  query?: string;
  className?: string;
}

export const TavilySearchResults: React.FC<TavilySearchResultsProps> = ({
  results,
  query,
  className,
}) => {
  if (!results || results.length === 0) {
    return (
      <Card className={cn("w-full", className)}>
        <CardContent className="p-4">
          <View className="flex-row items-center justify-center">
            <Ionicons name="search-outline" size={20} color="#666" />
            <Small className="ml-2 text-muted-foreground">
              No search results found
            </Small>
          </View>
        </CardContent>
      </Card>
    );
  }

  return (
    <View className={cn("w-full", className)}>
      <View className="mb-3 flex-row items-center">
        <Ionicons name="search" size={16} color="#6366f1" />
        <Small className="ml-2 text-primary font-medium">
          {query ? `Search results for "${query}"` : "Search results"}
        </Small>
        <View className="ml-auto bg-muted rounded-full px-2 py-0.5">
          <Small className="text-muted-foreground">
            {results.length} results
          </Small>
        </View>
      </View>

      {results.map((result, index) => (
        <TavilySearchCard key={index} result={result} index={index} />
      ))}
    </View>
  );
};

export default TavilySearchResults;
