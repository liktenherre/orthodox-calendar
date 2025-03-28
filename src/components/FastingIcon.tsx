import React from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { P, Muted } from "@/components/ui/typography";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { useThemeColors } from "@/utils/useThemeColors";

// Detailed explanations for each fasting level
const FASTING_EXPLANATIONS: Record<string, string> = {
  "Strict Fast":
    "Abstinence from meat, dairy, fish, wine, and oil. Typically observed on weekdays during Great Lent.",
  "Lenten Fast":
    "Abstinence from meat and dairy products. Sometimes wine and oil are permitted depending on the day or local custom.",
  "Wine and Oil":
    "Meat and dairy are abstained from, but wine and oil are permitted. Often observed on specific feast days during fasts.",
  "Fish, Wine, and Oil":
    "Meat and dairy are abstained from, but fish, wine, and oil are permitted. Common on major feast days during fasting seasons.",
  "No Fast": "No dietary restrictions apply today.",
};

// Map fasting levels to icons and colors
const getFastingVisuals = (fastLevel: string) => {
  const colors = useThemeColors();
  const levels: Record<
    string,
    { icon: keyof typeof Ionicons.glyphMap; color: string }
  > = {
    "Strict Fast": { icon: "water-outline", color: colors.destructive },
    "Lenten Fast": { icon: "leaf-outline", color: colors.accent },
    "Wine and Oil": { icon: "wine-outline", color: colors.secondary },
    "Fish, Wine, and Oil": { icon: "fish-outline", color: colors.primary },
    "No Fast": { icon: "checkmark-circle-outline", color: colors.foreground },
  };

  return (
    levels[fastLevel] || {
      icon: "help-circle-outline",
      color: colors.mutedForeground,
    }
  );
};

// Component for displaying fasting icon and text with tooltip
export const FastingIcon = ({
  type,
  exception,
}: {
  type: string;
  exception?: string;
}) => {
  const { icon, color } = getFastingVisuals(type);
  const explanation =
    FASTING_EXPLANATIONS[type] || "Details about this level are not available.";

  return (
    <Tooltip>
      <TooltipTrigger className="flex-row items-center space-x-2 bg-card/90 border border-border rounded-full px-3 py-1.5 active:opacity-80">
        <Ionicons name={icon} size={16} color={color} />
        <P className="text-sm text-card-foreground">
          {type}
          {exception ? ` (${exception})` : ""}
        </P>
      </TooltipTrigger>
      <TooltipContent className="bg-popover border border-border p-2 rounded">
        <P className="text-popover-foreground text-sm">{explanation}</P>
      </TooltipContent>
    </Tooltip>
  );
};
