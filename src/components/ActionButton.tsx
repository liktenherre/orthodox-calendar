import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/button";
import { P } from "@/components/ui/typography";

interface ActionButtonProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  variant?:
    | "default"
    | "secondary"
    | "outline"
    | "destructive"
    | "ghost"
    | "link";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

/**
 * A reusable action button component with icon support
 */
const ActionButton: React.FC<ActionButtonProps> = ({
  label,
  icon,
  onPress,
  variant = "default",
  size = "default",
  className = "",
}) => {
  return (
    <Button
      variant={variant}
      size={size}
      onPress={onPress}
      className={`flex-row items-center justify-center ${className}`}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={size === "sm" ? 16 : size === "lg" ? 24 : 20}
          color="white"
          style={{ marginRight: 8 }}
        />
      )}
      <P className="text-primary-foreground font-medium">{label}</P>
    </Button>
  );
};

export default ActionButton;
