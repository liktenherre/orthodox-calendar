import React, { ReactNode } from "react";
import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/utils/useThemeColors";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { P } from "@/components/ui/typography";

interface ContentCardProps {
  title: string;
  children: ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  actionIcon?: keyof typeof Ionicons.glyphMap;
  className?: string;
}

/**
 * A reusable card component for displaying content sections
 */
const ContentCard: React.FC<ContentCardProps> = ({
  title,
  children,
  icon,
  onPress,
  actionIcon = "arrow-forward-circle-outline",
  className = "",
}) => {
  const colors = useThemeColors();

  return (
    <Card className={`mb-4 shadow-sm ${className}`}>
      <CardHeader className="flex-row justify-between items-center pb-3">
        <View className="flex-row items-center">
          {icon && (
            <Ionicons
              name={icon}
              size={20}
              color={colors.primary}
              style={{ marginRight: 8 }}
            />
          )}
          <CardTitle className="text-lg">{title}</CardTitle>
        </View>
        {onPress && (
          <Pressable onPress={onPress} className="active:scale-95">
            <Ionicons name={actionIcon} size={24} color={colors.primary} />
          </Pressable>
        )}
      </CardHeader>
      <CardContent>
        {typeof children === "string" ? <P>{children}</P> : children}
      </CardContent>
    </Card>
  );
};

export default ContentCard;
