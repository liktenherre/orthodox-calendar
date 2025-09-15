import { action } from "./_generated/server";
import { v } from "convex/values";

// Types for Orthodox calendar API responses
export type DaySchema = {
  date: string;
  saints: Array<{
    name: string;
    desc?: string;
  }>;
  feasts: Array<{
    name: string;
    desc?: string;
  }>;
  fasting: {
    type: string;
    desc: string;
  };
  readings: Array<{
    source: string;
    book: string;
    description: string;
    display: string;
    short_display: string;
    passage: null;
  }>;
};

export type DaySchemaLite = {
  date: string;
  saints_count: number;
  feasts_count: number;
  fasting_type: string;
};

export const getTodayCalendar = action({
  args: {
    calendar: v.optional(v.union(v.literal("gregorian"), v.literal("julian"))),
  },
  handler: async (ctx, args): Promise<DaySchema> => {
    const calendar = args.calendar ?? "gregorian";

    try {
      const response = await fetch(`https://orthocal.info/api/${calendar}/`);

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data: DaySchema = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching Orthodox calendar data:", error);
      throw error;
    }
  },
});

export const getCalendarDay = action({
  args: {
    calendar: v.optional(v.union(v.literal("gregorian"), v.literal("julian"))),
    year: v.number(),
    month: v.number(),
    day: v.number(),
  },
  handler: async (ctx, args): Promise<DaySchema> => {
    const calendar = args.calendar ?? "gregorian";

    try {
      const response = await fetch(
        `https://orthocal.info/api/${calendar}/${args.year}/${args.month}/${args.day}/`,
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
  },
});

export const getCalendarMonth = action({
  args: {
    calendar: v.optional(v.union(v.literal("gregorian"), v.literal("julian"))),
    year: v.number(),
    month: v.number(),
  },
  handler: async (ctx, args): Promise<DaySchemaLite[]> => {
    const calendar = args.calendar ?? "gregorian";

    try {
      const response = await fetch(
        `https://orthocal.info/api/${calendar}/${args.year}/${args.month}/`,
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
  },
});
