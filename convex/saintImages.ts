import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getSaintImages = query({
  args: {
    month: v.number(),
    day: v.number(),
  },
  handler: async (ctx, args) => {
    // Find the saint day first
    const saintDay = await ctx.db
      .query("saintDays")
      .withIndex("by_month_day", (q) =>
        q.eq("month", args.month).eq("day", args.day),
      )
      .first();

    if (!saintDay) {
      return [];
    }

    // Get all saint images for this day
    const saintImages = await ctx.db
      .query("saintImages")
      .withIndex("by_saint_day", (q) => q.eq("saintDayId", saintDay._id))
      .collect();

    return saintImages;
  },
});

export const create = mutation({
  args: {
    saintName: v.string(),
    imageUrl: v.string(),
    fileName: v.string(),
    smallUrl: v.optional(v.string()),
    saintDayId: v.id("saintDays"),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    const imageId = await ctx.db.insert("saintImages", args);
    return await ctx.db.get(imageId);
  },
});
