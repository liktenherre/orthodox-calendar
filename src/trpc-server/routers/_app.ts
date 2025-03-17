import { DaySchema, DaySchemaLite } from "@/types/orthocal-api";
import * as trpcNext from "@trpc/server/adapters/next";
import { z } from "zod";
import { procedure, router } from "../trpc";
import {
  saintImageService,
  SaintImageData,
} from "@/services/saintImageService";

export type ReadingSchemaLite = {
  source: string;
  book: string;
  description: string;
  display: string;
  short_display: string;
  passage: null;
};

export const appRouter = router({
  // New procedure for Orthodox Calendar API
  getTodayCalendar: procedure
    .input(
      z.object({
        calendar: z.enum(["gregorian", "julian"]).default("gregorian"),
      })
    )
    .query(async ({ input }) => {
      try {
        const response = await fetch(
          `https://orthocal.info/api/${input.calendar}/`
        );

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
      })
    )
    .query(async ({ input }) => {
      try {
        const response = await fetch(
          `https://orthocal.info/api/${input.calendar}/${input.year}/${input.month}/${input.day}/`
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
      })
    )
    .query(async ({ input }) => {
      try {
        const response = await fetch(
          `https://orthocal.info/api/${input.calendar}/${input.year}/${input.month}/`
        );

        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }

        const data: DaySchemaLite[] = await response.json();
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
      })
    )
    .query(async ({ input }) => {
      try {
        const images = await saintImageService.getSaintImagesForDay(
          input.month,
          input.day
        );
        return images;
      } catch (error) {
        console.error("Error fetching saint images:", error);
        throw error;
      }
    }),
});

export type AppRouter = typeof appRouter;
export { trpcNext };
