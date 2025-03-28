import React, { useState, useEffect, useRef } from "react";
import { View, Pressable, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/utils/useThemeColors";
import { P } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";

// Component for the prayer timer
const PrayerTimer = ({
  onComplete,
}: {
  onComplete: (duration: number) => void;
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const colors = useThemeColors();

  useEffect(() => {
    // Clean up timer on unmount
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const formatTime = (timeInSeconds: number) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  const startTimer = () => {
    if (isRunning) return;

    setIsRunning(true);
    startTimeRef.current = Date.now() - elapsedTime * 1000;

    timerRef.current = setInterval(() => {
      if (startTimeRef.current) {
        const elapsedSeconds = Math.floor(
          (Date.now() - startTimeRef.current) / 1000
        );
        setElapsedTime(elapsedSeconds);
      }
    }, 1000);
  };

  const stopTimer = () => {
    if (!isRunning) return;

    setIsRunning(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const resetTimer = () => {
    stopTimer();
    setElapsedTime(0);
  };

  const completeTimer = () => {
    if (elapsedTime > 0) {
      onComplete(elapsedTime);
      resetTimer();
    } else {
      Alert.alert("Timer Empty", "Please use the timer before completing.");
    }
  };

  return (
    <View className="mt-2">
      <View className="items-center mb-4">
        <P className="text-5xl font-bold">{formatTime(elapsedTime)}</P>
      </View>

      <View className="flex-row justify-center gap-4">
        {!isRunning ? (
          <Button
            variant="default"
            onPress={startTimer}
            className="flex-row items-center px-6 py-3"
          >
            <Ionicons
              name="play"
              size={18}
              color={colors.primaryForeground}
              className="mr-2"
            />
            <P className="text-primary-foreground">Start</P>
          </Button>
        ) : (
          <Button
            variant="secondary"
            onPress={stopTimer}
            className="flex-row items-center px-6 py-3"
          >
            <Ionicons
              name="pause"
              size={18}
              color={colors.foreground}
              className="mr-2"
            />
            <P>Pause</P>
          </Button>
        )}

        <Button
          variant="outline"
          onPress={resetTimer}
          className="flex-row items-center px-6 py-3"
          disabled={elapsedTime === 0}
        >
          <Ionicons
            name="refresh"
            size={18}
            color={colors.foreground}
            className="mr-2"
          />
          <P>Reset</P>
        </Button>
      </View>

      <Button
        variant="default"
        onPress={completeTimer}
        className="mt-4 flex-row items-center justify-center"
        disabled={elapsedTime === 0}
      >
        <Ionicons
          name="checkmark-circle"
          size={18}
          color={colors.primaryForeground}
          className="mr-2"
        />
        <P className="text-primary-foreground">Complete Prayer</P>
      </Button>
    </View>
  );
};

export default PrayerTimer;
