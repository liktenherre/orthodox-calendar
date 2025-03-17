import React from "react";
import { View, Pressable, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/utils/useThemeColors";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface ContentCardProps {
  title: string;
  children: React.ReactNode;
  icon?: string;
  actionIcon?: string;
  onPress?: () => void;
  onActionPress?: () => void;
  className?: string;
}

/**
 * A reusable card component for displaying content sections
 */
export const ContentCard: React.FC<ContentCardProps> = ({
  title,
  children,
  icon,
  actionIcon,
  onPress,
  onActionPress,
  className,
}) => {
  const colors = useThemeColors();

  return (
    <Card className={`mb-4 ${className || ""}`}>
      <CardHeader className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          {icon && (
            <Ionicons
              name={icon as any}
              size={20}
              color={colors.primary}
              style={{ marginRight: 8 }}
            />
          )}
          <CardTitle>{title}</CardTitle>
        </View>

        {actionIcon && onActionPress && (
          <Pressable
            className="p-2 rounded-full active:bg-muted active:scale-95"
            onPress={onActionPress}
          >
            <Ionicons
              name={actionIcon as any}
              size={20}
              color={colors.primary}
            />
          </Pressable>
        )}
      </CardHeader>

      <Pressable
        onPress={onPress}
        className={`${onPress ? "active:opacity-80" : ""}`}
      >
        <CardContent className="p-4">
          {typeof children === "string" ? <Text>{children}</Text> : children}
        </CardContent>
      </Pressable>
    </Card>
  );
};
