import { ConvexClient } from "convex/browser";
import { api } from "../convex/_generated/api";
import { readFileSync, existsSync } from "fs";

async function migrateToConvex() {
  const convexUrl = process.env.CONVEX_URL;
  if (!convexUrl) {
    console.error("CONVEX_URL environment variable not found");
    return;
  }

  const convex = new ConvexClient(convexUrl);

  try {
    console.log("Starting Convex migration...");

    // Check if we have exported data, otherwise use sample data
    const dataFile = existsSync('scripts/prisma-export.json')
      ? 'scripts/prisma-export.json'
      : 'scripts/sample-data.json';

    console.log(`Using data from: ${dataFile}`);
    const exportData = JSON.parse(readFileSync(dataFile, 'utf-8'));

    // Map to store old ID to new Convex ID mappings
    const saintDayIdMap = new Map<number, any>();
    const prayerGoalIdMap = new Map<string, any>();

    // 1. Migrate Saint Days first (no dependencies)
    console.log("\n1. Migrating Saint Days...");
    for (const saintDay of exportData.saintDays) {
      try {
        const convexSaintDay = await convex.mutation(api.saintDays.create, {
          month: saintDay.month,
          day: saintDay.day,
          scrapeYear: saintDay.scrapeYear,
          lastScraped: saintDay.lastScraped,
        });
        saintDayIdMap.set(saintDay.id, convexSaintDay);
        console.log(`✓ Migrated saint day ${saintDay.month}/${saintDay.day}`);
      } catch (error) {
        console.error(`✗ Failed to migrate saint day ${saintDay.month}/${saintDay.day}:`, error);
      }
    }

    // 2. Migrate Saint Images (depends on Saint Days)
    console.log("\n2. Migrating Saint Images...");
    for (const saintDay of exportData.saintDays) {
      const convexSaintDayId = saintDayIdMap.get(saintDay.id);
      if (!convexSaintDayId) {
        console.error(`No Convex ID found for saint day ${saintDay.id}`);
        continue;
      }

      for (const image of saintDay.saintImages) {
        try {
          await convex.mutation(api.saintImages.create, {
            saintName: image.saintName,
            imageUrl: image.imageUrl,
            fileName: image.fileName,
            smallUrl: image.smallUrl,
            saintDayId: convexSaintDayId,
            createdAt: image.createdAt,
          });
          console.log(`✓ Migrated saint image: ${image.saintName}`);
        } catch (error) {
          console.error(`✗ Failed to migrate saint image ${image.saintName}:`, error);
        }
      }
    }

    // 3. Migrate Prayer Goals (no dependencies)
    console.log("\n3. Migrating Prayer Goals...");
    for (const goal of exportData.prayerGoals) {
      try {
        const convexGoal = await convex.mutation(api.prayer.addPrayerGoal, {
          name: goal.name,
          goal: goal.goal,
        });

        // Update with additional fields
        if (convexGoal) {
          await convex.mutation(api.prayer.updatePrayerGoal, {
            goalId: convexGoal._id,
            streak: goal.streak,
            completed: goal.completed,
            lastCompleted: goal.lastCompleted,
          });
        }

        prayerGoalIdMap.set(goal.id, convexGoal._id);
        console.log(`✓ Migrated prayer goal: ${goal.name}`);
      } catch (error) {
        console.error(`✗ Failed to migrate prayer goal ${goal.name}:`, error);
      }
    }

    // 4. Migrate Prayer Records (depends on Prayer Goals)
    console.log("\n4. Migrating Prayer Records...");
    for (const record of exportData.prayerRecords) {
      try {
        // Map old goal IDs to new Convex IDs
        const mappedGoalIds = record.completedGoals
          .map((oldId: string) => prayerGoalIdMap.get(oldId))
          .filter((id: any) => id !== undefined);

        await convex.mutation(api.prayer.createPrayerRecord, {
          date: record.date,
          completedGoals: mappedGoalIds,
          totalPrayerTime: record.totalPrayerTime,
        });
        console.log(`✓ Migrated prayer record for ${record.date}`);
      } catch (error) {
        console.error(`✗ Failed to migrate prayer record for ${record.date}:`, error);
      }
    }

    console.log("\n✅ Migration completed successfully!");
    console.log("\nSummary:");
    console.log(`- Saint Days: ${exportData.saintDays.length}`);
    console.log(`- Saint Images: ${exportData.saintDays.reduce((sum: number, day: any) => sum + day.saintImages.length, 0)}`);
    console.log(`- Prayer Goals: ${exportData.prayerGoals.length}`);
    console.log(`- Prayer Records: ${exportData.prayerRecords.length}`);

  } catch (error) {
    console.error("Migration failed:", error);
  }
}

migrateToConvex();
