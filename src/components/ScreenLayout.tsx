import React, { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useThemeColors } from "@/utils/useThemeColors";
import { H2, P } from "@/components/ui/typography";

interface ScreenLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  showHeaderGradient?: boolean;
  headerContent?: ReactNode;
  scrollable?: boolean;
}

/**
 * A consistent layout component for screens in the Orthodox Daily app
 */
const ScreenLayout: React.FC<ScreenLayoutProps> = ({
  children,
  title,
  subtitle,
  showHeaderGradient = false,
  headerContent,
  scrollable = true,
}) => {
  const colors = useThemeColors();

  const content = (
    <>
      {/* Header section */}
      {(showHeaderGradient || title || headerContent) && (
        <View className={showHeaderGradient ? "" : "pt-6 pb-8 px-4"}>
          {showHeaderGradient ? (
            <LinearGradient
              colors={[colors.primary, "#A34726", "#1E1E1E"]}
              locations={[0, 0.6, 1]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              className="pt-8 pb-10 px-4 rounded-b-3xl shadow-lg"
            >
              {headerContent ? (
                headerContent
              ) : (
                <View className="items-center">
                  {title && (
                    <H2 className="text-primary-foreground font-bold mb-2 text-center">
                      {title}
                    </H2>
                  )}
                  {subtitle && (
                    <P className="text-primary-foreground opacity-80 text-center">
                      {subtitle}
                    </P>
                  )}
                </View>
              )}
            </LinearGradient>
          ) : (
            <View className="items-center">
              {headerContent ? (
                headerContent
              ) : (
                <>
                  {title && (
                    <H2 className="font-bold mb-2 text-center">{title}</H2>
                  )}
                  {subtitle && (
                    <P className="text-muted-foreground text-center">
                      {subtitle}
                    </P>
                  )}
                </>
              )}
            </View>
          )}
        </View>
      )}

      {/* Main content */}
      <View className="flex-1 px-4 gap-2">{children}</View>
    </>
  );

  // Wrap in ScrollView if scrollable is true
  if (scrollable) {
    return <ScrollView className="flex-1 bg-background">{content}</ScrollView>;
  }

  return <View className="flex-1 bg-background">{content}</View>;
};

export default ScreenLayout;
