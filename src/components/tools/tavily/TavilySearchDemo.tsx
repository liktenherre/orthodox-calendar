import React from "react";
import { View, ScrollView } from "react-native";
import { P, H3 } from "@/components/ui/typography";
import { Card, CardContent } from "@/components/ui/card";
import TavilySearchResults from "./TavilySearchResults";

// Sample search results for demonstration
const sampleResults = [
  {
    title:
      "Yahoo News: Latest and Breaking News, Headlines, Live Updates, and More",
    url: "https://news.yahoo.com/",
    content:
      "These St. Louis suburbs ranked as best places to live in the U.S. Five suburbs in the St. Louis region ranked within the top 50 places to live in the country, according to a new report. A chilling twist emerged Friday in the death of Adan Manzano, a 27-year-old TV reporter who traveled to cover the Super Bowl but mysteriously died in a hotel room.",
    score: 0.46235222,
    raw_content: null,
  },
  {
    title: "Fox News - Breaking News Updates | Latest News Headlines | Photos",
    url: "https://www.foxnews.com/",
    content:
      "President Trump surprises world with statement on North Korea. Democrats critical of DOGE are not talking about what Elon Musk is 'finding,' says Kennedy. Blue city sues Trump admin over axing diversity, equity and inclusion programs.",
    score: 0.45188335,
    raw_content: null,
  },
  {
    title: "Breaking News, Latest News and Videos | CNN",
    url: "https://www.cnn.com/",
    content:
      "Breaking News, Latest News and Videos | CNN US World Politics Business Health Entertainment Style Travel Sports Science Climate Weather Ukraine-Russia War Israel-Hamas War Underscored Games CNN10 CNN 5 Things About CNN CNN Newsletters Work for CNN",
    score: 0.3891524,
    raw_content: null,
  },
];

export const TavilySearchDemo: React.FC = () => {
  return (
    <ScrollView className="flex-1 p-4">
      <Card className="mb-6">
        <CardContent className="p-4">
          <H3 className="mb-2">Tavily Search Component Demo</H3>
          <P className="text-muted-foreground mb-4">
            This is a demonstration of the Tavily search results component. In a
            real application, this would display actual search results from the
            Tavily API.
          </P>
        </CardContent>
      </Card>

      <View className="mb-6">
        <TavilySearchResults results={sampleResults} query="latest news" />
      </View>

      <View className="mb-6">
        <TavilySearchResults results={[]} query="nonexistent query" />
      </View>
    </ScrollView>
  );
};

export default TavilySearchDemo;
