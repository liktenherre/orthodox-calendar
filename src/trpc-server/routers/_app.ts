import { saintImageService } from "@/services/saintImageService";
import { DaySchema, DaySchemaLite } from "@/types/orthocal-api";
import * as trpcNext from "@trpc/server/adapters/next";
import {
  format,
  isYesterday,
  parseISO,
  differenceInCalendarDays,
} from "date-fns";
import { z } from "zod";
import prisma from "~/prisma/prismaClient";
import { procedure, router } from "../trpc";
import { prayerRouter } from "./prayer";

export type ReadingSchemaLite = {
  source: string;
  book: string;
  description: string;
  display: string;
  short_display: string;
  passage: null;
};

// Prayer tracking types
export interface PrayerGoal {
  id: string;
  name: string;
  goal: string; // "Daily", "Weekly", etc.
  streak: number;
  completed: boolean;
  lastCompleted: string | null; // ISO date string
}

export interface PrayerRecord {
  date: string; // ISO date string (YYYY-MM-DD)
  completedGoals: string[]; // Array of prayer goal IDs completed on this date
  totalPrayerTime: number; // Total prayer time in seconds
}

// Helper function to update prayer streaks
const updateStreaks = async (): Promise<void> => {
  try {
    // First, update Prisma schema by generating a migration
    // npx prisma migrate dev --name add_prayer_tracking

    const goals = await prisma.prayerGoal.findMany();
    const records = await prisma.prayerRecord.findMany();
    const today = format(new Date(), "yyyy-MM-dd");

    // Create a map for faster lookups
    const recordsMap = records.reduce(
      (acc, record) => {
        const completedGoals = JSON.parse(record.completedGoals);
        acc[record.date] = {
          ...record,
          completedGoals,
        };
        return acc;
      },
      {} as Record<string, any>,
    );

    // Reset completed status if it's a new day
    for (const goal of goals) {
      let { streak, completed, lastCompleted } = goal;

      // Check if already completed today
      if (lastCompleted === today) {
        continue;
      }

      // Get the record for today
      const todayRecord = recordsMap[today];
      const isCompletedToday = todayRecord?.completedGoals.includes(goal.id);

      // Reset completed status
      completed = isCompletedToday || false;

      // Update streak based on completion status
      if (isCompletedToday) {
        streak += 1;
        lastCompleted = today;
      } else if (goal.goal === "Daily" && lastCompleted) {
        // For daily goals, break streak if a day was missed
        const lastCompletedDate = new Date(lastCompleted);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        if (
          format(lastCompletedDate, "yyyy-MM-dd") !==
          format(yesterday, "yyyy-MM-dd")
        ) {
          streak = 0;
        }
      }

      // Update the goal in the database
      await prisma.prayerGoal.update({
        where: { id: goal.id },
        data: {
          streak,
          completed,
          lastCompleted,
        },
      });
    }
  } catch (error) {
    console.error("Error updating streaks:", error);
  }
};

export const appRouter = router({
  // New procedure for Orthodox Calendar API
  getTodayCalendar: procedure
    .input(
      z.object({
        calendar: z.enum(["gregorian", "julian"]).default("gregorian"),
      }),
    )
    .query(async ({ input }) => {
      try {
        const response = await fetch(
          `https://orthocal.info/api/${input.calendar}/`,
        );
        console.log("Response:", response);

        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }

        const data: DaySchema = await response.json();

        return data;
      } catch (error) {
        console.error("Error fetching Orthodox calendar data:", error);
        throw error;
      }
    }),

  // Get specific day from the calendar
  getCalendarDay: procedure
    .input(
      z.object({
        calendar: z.enum(["gregorian", "julian"]).default("gregorian"),
        year: z.number().min(1583).max(4099),
        month: z.number().min(1).max(12),
        day: z.number().min(1).max(31),
      }),
    )
    .query(async ({ input }) => {
      try {
        const response = await fetch(
          `https://orthocal.info/api/${input.calendar}/${input.year}/${input.month}/${input.day}/`,
        );

        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }

        const data: DaySchema = await response.json();
        return data;
      } catch (error) {
        console.error("Error fetching Orthodox calendar day data:", error);
        throw error;
      }
    }),

  // Get entire month data
  getCalendarMonth: procedure
    .input(
      z.object({
        calendar: z.enum(["gregorian", "julian"]).default("gregorian"),
        year: z.number().min(1583).max(4099),
        month: z.number().min(1).max(12),
      }),
    )
    .query(async ({ input }) => {
      try {
        const response = await fetch(
          `https://orthocal.info/api/${input.calendar}/${input.year}/${input.month}/`,
        );

        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }

        const data: DaySchemaLite[] = await response.json();
        console.log(JSON.stringify(data, null, 2));
        return data;
      } catch (error) {
        console.error("Error fetching Orthodox calendar month data:", error);
        throw error;
      }
    }),

  // Get saint images for a specific day
  getSaintImages: procedure
    .input(
      z.object({
        month: z.number().min(1).max(12),
        day: z.number().min(1).max(31),
      }),
    )
    .query(async ({ input }) => {
      try {
        const images = await saintImageService.getSaintImagesForDay(
          input.month,
          input.day,
        );
        return images;
      } catch (error) {
        console.error("Error fetching saint images:", error);
        throw error;
      }
    }),

  // Prayer Tracker procedures
  getPrayerGoals: procedure.query(async () => {
    try {
      await updateStreaks();
      const goals = await prisma.prayerGoal.findMany();
      return goals;
    } catch (error) {
      console.error("Error getting prayer goals:", error);
      return [];
    }
  }),

  addPrayerGoal: procedure
    .input(
      z.object({
        name: z.string(),
        goal: z.string(),
      }),
    )
    .mutation(async ({ input }) => {
      try {
        const newGoal = await prisma.prayerGoal.create({
          data: {
            name: input.name,
            goal: input.goal,
            streak: 0,
            completed: false,
            lastCompleted: null,
          },
        });

        return newGoal;
      } catch (error) {
        console.error("Error adding prayer goal:", error);
        throw error;
      }
    }),

  completePrayerGoal: procedure
    .input(
      z.object({
        goalId: z.string(),
        completed: z.boolean(),
      }),
    )
    .mutation(async ({ input }) => {
      try {
        const today = format(new Date(), "yyyy-MM-dd");
        const todayDate = parseISO(today);

        // Fetch the goal first to check its current state
        const goal = await prisma.prayerGoal.findUnique({
          where: { id: input.goalId },
        });

        if (!goal) {
          throw new Error("Goal not found");
        }

        let newStreak = goal.streak;
        let newLastCompleted = goal.lastCompleted;

        if (input.completed) {
          // Only update if not already marked completed today
          if (goal.lastCompleted !== today) {
            newLastCompleted = today;
            const lastCompletedDate = goal.lastCompleted
              ? parseISO(goal.lastCompleted)
              : null;

            if (goal.goal === "Daily") {
              // If it's a daily goal and was completed yesterday, increment streak
              if (lastCompletedDate && isYesterday(lastCompletedDate)) {
                newStreak = goal.streak + 1;
              } else {
                // Otherwise, start streak at 1
                newStreak = 1;
              }
            } else {
              // For non-daily goals, incrementing might depend on specific rules,
              // For now, let's just increment if completed. Consider adding more logic based on goal type ("Weekly", etc.)
              newStreak = goal.streak + 1; // Simple increment for now
            }
          }
          // If already completed today, streak and lastCompleted remain unchanged.
        } else {
          // If un-completing a goal marked completed today
          if (goal.lastCompleted === today) {
            newLastCompleted = goal.lastCompleted; // Keep today's date for now, streak resets below if needed
            // If it was a daily goal, and uncompleted, the streak might need adjustment
            // depending on whether the *previous* day was completed.
            // For simplicity now, we'll let the nightly/on-load streak check handle full resets.
            // Let's revert the streak increment that happened *today*.
            const lastCompletedDate = goal.lastCompleted
              ? parseISO(goal.lastCompleted)
              : null;
            if (lastCompletedDate && isYesterday(lastCompletedDate)) {
              newStreak = goal.streak; // Revert today's increment
            } else {
              // If the streak started today, resetting it means going back to 0
              newStreak = 0;
            }
            // Mark as not completed today by setting lastCompleted to null or previous date
            // Finding the *actual* previous completion date is complex, let's set to null
            // The updateStreaks function will handle gaps correctly.
            newLastCompleted = null; // Or find the actual previous date if important
          }
          // If un-completing a goal completed on a previous day, streak is handled by updateStreaks.
          // No change to streak or lastCompleted here.
        }

        // Update the goal in the database
        const updatedGoal = await prisma.prayerGoal.update({
          where: { id: input.goalId },
          data: {
            completed: input.completed && goal.lastCompleted === today, // Mark completed only if action is 'complete' and it's for today
            lastCompleted: newLastCompleted,
            streak: newStreak,
          },
        });

        // Get or create today's record
        let todayRecord = await prisma.prayerRecord.findUnique({
          where: { date: today },
        });

        // Parse completedGoals if record exists
        let completedGoals: string[] = [];
        if (todayRecord) {
          completedGoals = JSON.parse(todayRecord.completedGoals);
        }

        // Update the completedGoals array
        if (input.completed && !completedGoals.includes(input.goalId)) {
          completedGoals.push(input.goalId);
        } else if (!input.completed) {
          completedGoals = completedGoals.filter((id) => id !== input.goalId);
        }

        // Update or create the record
        if (todayRecord) {
          await prisma.prayerRecord.update({
            where: { date: today },
            data: { completedGoals: JSON.stringify(completedGoals) },
          });
        } else {
          await prisma.prayerRecord.create({
            data: {
              date: today,
              completedGoals: JSON.stringify(completedGoals),
              totalPrayerTime: 0,
            },
          });
        }

        return updatedGoal;
      } catch (error) {
        console.error("Error completing prayer goal:", error);
        throw error;
      }
    }),

  deletePrayerGoal: procedure.input(z.string()).mutation(async ({ input }) => {
    try {
      await prisma.prayerGoal.delete({
        where: { id: input },
      });
      return true;
    } catch (error) {
      console.error("Error deleting prayer goal:", error);
      throw error;
    }
  }),

  recordPrayerTime: procedure
    .input(
      z.object({
        duration: z.number(), // Duration in seconds
      }),
    )
    .mutation(async ({ input }) => {
      try {
        const today = format(new Date(), "yyyy-MM-dd");

        // Get or create today's record
        let todayRecord = await prisma.prayerRecord.findUnique({
          where: { date: today },
        });

        if (!todayRecord) {
          todayRecord = await prisma.prayerRecord.create({
            data: {
              date: today,
              completedGoals: JSON.stringify([]),
              totalPrayerTime: input.duration,
            },
          });
        } else {
          // Update the record with the new prayer time
          todayRecord = await prisma.prayerRecord.update({
            where: { date: today },
            data: {
              totalPrayerTime: todayRecord.totalPrayerTime + input.duration,
            },
          });
        }

        // Parse completedGoals for return
        return {
          ...todayRecord,
          completedGoals: JSON.parse(todayRecord.completedGoals),
        };
      } catch (error) {
        console.error("Error recording prayer time:", error);
        throw error;
      }
    }),

  getPrayerRecords: procedure
    .input(
      z.object({
        year: z.number().optional(),
        month: z.number().optional(),
      }),
    )
    .query(async ({ input }) => {
      try {
        let whereClause = {};

        if (input.year || input.month) {
          const dateFilters = [];

          if (input.year) {
            const yearStart = `${input.year}-01-01`;
            const yearEnd = `${input.year}-12-31`;
            dateFilters.push({
              date: {
                gte: yearStart,
                lte: yearEnd,
              },
            });
          }

          if (input.month) {
            // Create month filters for the current year or the provided year
            const year = input.year || new Date().getFullYear();
            const monthStr = input.month.toString().padStart(2, "0");

            const monthStart = `${year}-${monthStr}-01`;
            const monthEnd =
              input.month === 12
                ? `${year}-12-31`
                : `${year}-${(input.month + 1).toString().padStart(2, "0")}-01`;

            dateFilters.push({
              date: {
                gte: monthStart,
                lt: monthEnd,
              },
            });
          }

          whereClause = {
            OR: dateFilters,
          };
        }

        const records = await prisma.prayerRecord.findMany({
          where: whereClause,
        });

        // Convert array to record object with date as key and parse completedGoals
        const recordsMap = records.reduce(
          (acc, record) => {
            acc[record.date] = {
              ...record,
              completedGoals: JSON.parse(record.completedGoals),
            };
            return acc;
          },
          {} as Record<string, any>,
        );

        return recordsMap;
      } catch (error) {
        console.error("Error getting prayer records:", error);
        throw error;
      }
    }),

  prayer: prayerRouter,
});

export type AppRouter = typeof appRouter;
export { trpcNext };
