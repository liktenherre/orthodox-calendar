import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    month: v.number(),
    day: v.number(),
    scrapeYear: v.number(),
    lastScraped: v.number(),
  },
  handler: async (ctx, args) => {
    const saintDayId = await ctx.db.insert("saintDays", args);
    return await ctx.db.get(saintDayId);
  },
});

export const getSaintDay = query({
  args: {
    month: v.number(),
    day: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("saintDays")
      .withIndex("by_month_day", (q) =>
        q.eq("month", args.month).eq("day", args.day)
      )
      .first();
  },
});
