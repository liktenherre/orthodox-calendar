import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Helper function to update prayer streaks
async function updateStreaks(ctx: any): Promise<void> {
  try {
    const goals = await ctx.db.query("prayerGoals").collect();
    const records = await ctx.db.query("prayerRecords").collect();
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    // Create a map for faster lookups
    const recordsMap = records.reduce((acc: any, record: any) => {
      acc[record.date] = record;
      return acc;
    }, {});

    // Reset completed status if it's a new day
    for (const goal of goals) {
      let { streak, completed, lastCompleted } = goal;

      // Check if already completed today
      if (lastCompleted === today) {
        continue;
      }

      // Get the record for today
      const todayRecord = recordsMap[today];
      const isCompletedToday = todayRecord?.completedGoals.includes(goal._id);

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
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        if (lastCompleted !== yesterdayStr) {
          streak = 0;
        }
      }

      // Update the goal in the database
      await ctx.db.patch(goal._id, {
        streak,
        completed,
        lastCompleted,
      });
    }
  } catch (error) {
    console.error("Error updating streaks:", error);
  }
}

export const getPrayerGoals = query({
  args: {},
  handler: async (ctx) => {
    // Update streaks before returning goals
    await updateStreaks(ctx);
    return await ctx.db.query("prayerGoals").collect();
  },
});

export const addPrayerGoal = mutation({
  args: {
    name: v.string(),
    goal: v.string(),
  },
  handler: async (ctx, args) => {
    const newGoal = await ctx.db.insert("prayerGoals", {
      name: args.name,
      goal: args.goal,
      streak: 0,
      completed: false,
    });

    return await ctx.db.get(newGoal);
  },
});

export const completePrayerGoal = mutation({
  args: {
    goalId: v.id("prayerGoals"),
    completed: v.boolean(),
  },
  handler: async (ctx, args) => {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    // Fetch the goal first to check its current state
    const goal = await ctx.db.get(args.goalId);
    if (!goal) {
      throw new Error("Goal not found");
    }

    let newStreak = goal.streak;
    let newLastCompleted = goal.lastCompleted;

    if (args.completed) {
      // Only update if not already marked completed today
      if (goal.lastCompleted !== today) {
        newLastCompleted = today;

        if (goal.goal === "Daily") {
          // If it's a daily goal and was completed yesterday, increment streak
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split("T")[0];

          if (goal.lastCompleted === yesterdayStr) {
            newStreak = goal.streak + 1;
          } else {
            // Otherwise, start streak at 1
            newStreak = 1;
          }
        } else {
          // For non-daily goals, simple increment
          newStreak = goal.streak + 1;
        }
      }
    } else {
      // If un-completing a goal marked completed today
      if (goal.lastCompleted === today) {
        newLastCompleted = undefined;
        newStreak = Math.max(0, goal.streak - 1);
      }
    }

    // Update the goal in the database
    const updatedGoal = await ctx.db.patch(args.goalId, {
      completed: args.completed && newLastCompleted === today,
      lastCompleted: newLastCompleted,
      streak: newStreak,
    });

    // Get or create today's record
    let todayRecord = await ctx.db
      .query("prayerRecords")
      .withIndex("by_date", (q) => q.eq("date", today))
      .first();

    // Update the completedGoals array
    let completedGoals: any[] = [];
    if (todayRecord) {
      completedGoals = [...todayRecord.completedGoals];
    }

    if (args.completed && !completedGoals.includes(args.goalId)) {
      completedGoals.push(args.goalId);
    } else if (!args.completed) {
      completedGoals = completedGoals.filter((id) => id !== args.goalId);
    }

    // Update or create the record
    if (todayRecord) {
      await ctx.db.patch(todayRecord._id, {
        completedGoals,
      });
    } else {
      await ctx.db.insert("prayerRecords", {
        date: today,
        completedGoals,
        totalPrayerTime: 0,
      });
    }

    return await ctx.db.get(args.goalId);
  },
});

export const deletePrayerGoal = mutation({
  args: { goalId: v.id("prayerGoals") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.goalId);
    return true;
  },
});

export const recordPrayerTime = mutation({
  args: {
    duration: v.number(), // Duration in seconds
  },
  handler: async (ctx, args) => {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    // Get or create today's record
    let todayRecord = await ctx.db
      .query("prayerRecords")
      .withIndex("by_date", (q) => q.eq("date", today))
      .first();

    if (!todayRecord) {
      const recordId = await ctx.db.insert("prayerRecords", {
        date: today,
        completedGoals: [],
        totalPrayerTime: args.duration,
      });
      todayRecord = await ctx.db.get(recordId);
    } else {
      // Update the record with the new prayer time
      await ctx.db.patch(todayRecord._id, {
        totalPrayerTime: todayRecord.totalPrayerTime + args.duration,
      });
      todayRecord = await ctx.db.get(todayRecord._id);
    }

    return todayRecord;
  },
});

export const getPrayerRecords = query({
  args: {
    year: v.optional(v.number()),
    month: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let records;

    if (args.year || args.month) {
      // Build date filter
      const year = args.year || new Date().getFullYear();
      const month = args.month;

      if (month) {
        const monthStr = month.toString().padStart(2, "0");
        const monthStart = `${year}-${monthStr}-01`;
        const nextMonth = month === 12 ? 1 : month + 1;
        const nextYear = month === 12 ? year + 1 : year;
        const monthEnd = `${nextYear}-${nextMonth.toString().padStart(2, "0")}-01`;

        // For now, get all records and filter in memory
        // In a real app, you might want to create better indexes
        const allRecords = await ctx.db.query("prayerRecords").collect();
        records = allRecords.filter(
          (record) => record.date >= monthStart && record.date < monthEnd,
        );
      } else {
        // Year filter only
        const yearStart = `${year}-01-01`;
        const yearEnd = `${year + 1}-01-01`;

        const allRecords = await ctx.db.query("prayerRecords").collect();
        records = allRecords.filter(
          (record) => record.date >= yearStart && record.date < yearEnd,
        );
      }
    } else {
      records = await ctx.db.query("prayerRecords").collect();
    }

    // Convert array to record object with date as key
    const recordsMap = records.reduce((acc: any, record: any) => {
      acc[record.date] = record;
      return acc;
    }, {});

    return recordsMap;
  },
});

export const updatePrayerGoal = mutation({
  args: {
    goalId: v.id("prayerGoals"),
    streak: v.optional(v.number()),
    completed: v.optional(v.boolean()),
    lastCompleted: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const updates: any = {};
    if (args.streak !== undefined) updates.streak = args.streak;
    if (args.completed !== undefined) updates.completed = args.completed;
    if (args.lastCompleted !== undefined)
      updates.lastCompleted = args.lastCompleted;

    await ctx.db.patch(args.goalId, updates);
    return await ctx.db.get(args.goalId);
  },
});

export const createPrayerRecord = mutation({
  args: {
    date: v.string(),
    completedGoals: v.array(v.id("prayerGoals")),
    totalPrayerTime: v.number(),
  },
  handler: async (ctx, args) => {
    const recordId = await ctx.db.insert("prayerRecords", args);
    return await ctx.db.get(recordId);
  },
});
