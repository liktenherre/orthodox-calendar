import React from "react";
import { View, ScrollView } from "react-native";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { H1, H2, H3, P, Muted, Small, Lead, BlockQuote } from "./ui/typography";
import { useThemeColors } from "@/utils/useThemeColors";

export function ThemeTester() {
  const colors = useThemeColors();

  const ColorSwatch = ({ color, name }: { color: string; name: string }) => (
    <View className="flex-row items-center mb-2">
      <View
        style={{ backgroundColor: color }}
        className="h-10 w-10 rounded-md mr-2 border border-border"
      />
      <View>
        <P>{name}</P>
        <Small>{color}</Small>
      </View>
    </View>
  );

  return (
    <ScrollView className="flex-1 p-4 bg-background">
      <H1 className="mb-4">Theme Tester</H1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Typography</CardTitle>
        </CardHeader>
        <CardContent>
          <H1 className="mb-2">Heading 1 (GermaniaOne)</H1>
          <H2 className="mb-2">Heading 2 (GermaniaOne)</H2>
          <H3 className="mb-2">Heading 3 (GermaniaOne)</H3>
          <Lead className="mb-2">Lead text (Montserrat Light)</Lead>
          <P className="mb-2">Paragraph text (Montserrat Regular)</P>
          <Small className="mb-2">Small text (Montserrat Medium)</Small>
          <Muted className="mb-2">Muted text (Montserrat Light)</Muted>
          <BlockQuote className="mb-2">
            Blockquote text (Montserrat Italic)
          </BlockQuote>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Colors</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="mb-4">
            <H3 className="mb-2">Base Colors</H3>
            <ColorSwatch color={colors.background} name="Background" />
            <ColorSwatch color={colors.foreground} name="Foreground" />
          </View>

          <View className="mb-4">
            <H3 className="mb-2">Brand Colors</H3>
            <ColorSwatch color={colors.primary} name="Primary (Terracotta)" />
            <ColorSwatch color={colors.accent} name="Accent (Cream)" />
          </View>

          <View className="mb-4">
            <H3 className="mb-2">UI Colors</H3>
            <ColorSwatch color={colors.card} name="Card" />
            <ColorSwatch color={colors.muted} name="Muted" />
            <ColorSwatch color={colors.secondary} name="Secondary" />
            <ColorSwatch color={colors.destructive} name="Destructive" />
            <ColorSwatch color={colors.border} name="Border" />
          </View>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Buttons</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="flex-row flex-wrap gap-2 mb-2">
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
          </View>
        </CardContent>
      </Card>

      <View className="h-20 mb-6 bg-primary-gradient rounded-md flex items-center justify-center">
        <P className="text-center text-primary-foreground">Primary Gradient</P>
      </View>

      <View className="h-20 mb-6 bg-header-gradient rounded-md flex items-center justify-center">
        <P className="text-center text-primary-foreground">Header Gradient</P>
      </View>
    </ScrollView>
  );
}

export default ThemeTester;
