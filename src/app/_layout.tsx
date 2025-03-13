import Providers from "@/providers";
import { Stack } from "expo-router";
import { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import "../global.css";
import { Platform, View } from "react-native";
import { overrideFetchImplementation } from "@langchain/langgraph-sdk";
import { customFetch } from "@/lib/utils";

overrideFetchImplementation(customFetch as unknown as typeof globalThis.fetch);

export default function Layout() {
  return (
    <Providers>
      <View className="flex-1 container max-w-screen-lg mx-auto ">
        <Stack>
          <Stack.Screen
            name="index"
            options={{
              ...commonOptions,
              title: "Chat",
            }}
          />
        </Stack>
      </View>
    </Providers>
  );
}

const commonOptions: NativeStackNavigationOptions =
  Platform.OS === "ios"
    ? {
        headerTintColor: "black",
        title: "",
        headerBlurEffect: "regular",
        headerTransparent: true,
      }
    : {
        headerTintColor: "black",
        title: "",
      };
