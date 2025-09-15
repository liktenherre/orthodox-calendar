import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  saintDays: defineTable({
    month: v.number(), // 1-12
    day: v.number(), // 1-31
    scrapeYear: v.number(), // Year when the data was scraped
    lastScraped: v.number(), // Unix timestamp (converted from DateTime)
  }).index("by_month_day", ["month", "day"]),

  saintImages: defineTable({
    saintName: v.string(), // Name of the saint
    imageUrl: v.string(), // Full URL to the image
    fileName: v.string(), // Just the file name part
    smallUrl: v.optional(v.string()), // URL to small version (optional)
    saintDayId: v.id("saintDays"), // Reference to saintDays table
    createdAt: v.number(), // Unix timestamp (converted from DateTime)
  })
    .index("by_saint_day", ["saintDayId"])
    .index("by_image_url", ["imageUrl"]),

  prayerGoals: defineTable({
    name: v.string(),
    goal: v.string(), // "Daily", "Weekly", etc.
    streak: v.number(),
    completed: v.boolean(),
    lastCompleted: v.optional(v.string()), // ISO date string (YYYY-MM-DD)
  }),

  prayerRecords: defineTable({
    date: v.string(), // ISO date format: YYYY-MM-DD
    completedGoals: v.array(v.id("prayerGoals")), // Array of prayer goal IDs (converted from JSON string)
    totalPrayerTime: v.number(), // Total prayer time in seconds
  }).index("by_date", ["date"]),
});
