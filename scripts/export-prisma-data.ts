import prisma from "../prisma/prismaClient";
import { writeFileSync } from "fs";

async function exportPrismaData() {
  try {
    console.log("Exporting Prisma data...");

    // Export SaintDays
    const saintDays = await prisma.saintDay.findMany({
      include: {
        saintImages: true,
      },
    });
    console.log(`Found ${saintDays.length} saint days`);

    // Export PrayerGoals
    const prayerGoals = await prisma.prayerGoal.findMany();
    console.log(`Found ${prayerGoals.length} prayer goals`);

    // Export PrayerRecords
    const prayerRecords = await prisma.prayerRecord.findMany();
    console.log(`Found ${prayerRecords.length} prayer records`);

    // Transform data for Convex format
    const exportData = {
      saintDays: saintDays.map(day => ({
        id: day.id,
        month: day.month,
        day: day.day,
        scrapeYear: day.scrapeYear,
        lastScraped: day.lastScraped.getTime(), // Convert to Unix timestamp
        saintImages: day.saintImages.map(image => ({
          id: image.id,
          saintName: image.saintName,
          imageUrl: image.imageUrl,
          fileName: image.fileName,
          smallUrl: image.smallUrl,
          createdAt: image.createdAt.getTime(), // Convert to Unix timestamp
        })),
      })),
      prayerGoals: prayerGoals.map(goal => ({
        id: goal.id,
        name: goal.name,
        goal: goal.goal,
        streak: goal.streak,
        completed: goal.completed,
        lastCompleted: goal.lastCompleted,
      })),
      prayerRecords: prayerRecords.map(record => ({
        date: record.date,
        completedGoals: JSON.parse(record.completedGoals), // Parse JSON string to array
        totalPrayerTime: record.totalPrayerTime,
      })),
    };

    // Write to file
    writeFileSync(
      'scripts/prisma-export.json',
      JSON.stringify(exportData, null, 2)
    );

    console.log("Data exported to scripts/prisma-export.json");

    // Generate some sample data if tables are empty
    if (exportData.saintDays.length === 0) {
      console.log("No saint days found, creating sample data...");
      const sampleData = {
        saintDays: [
          {
            id: 1,
            month: 1,
            day: 1,
            scrapeYear: 2024,
            lastScraped: Date.now(),
            saintImages: [
              {
                id: 1,
                saintName: "St. Basil the Great",
                imageUrl: "https://example.com/basil.jpg",
                fileName: "basil.jpg",
                smallUrl: "https://example.com/basil-small.jpg",
                createdAt: Date.now(),
              }
            ]
          }
        ],
        prayerGoals: [
          {
            id: "sample1",
            name: "Morning Prayer",
            goal: "Daily",
            streak: 5,
            completed: false,
            lastCompleted: "2024-01-01",
          }
        ],
        prayerRecords: [
          {
            date: "2024-01-01",
            completedGoals: ["sample1"],
            totalPrayerTime: 600, // 10 minutes
          }
        ]
      };

      writeFileSync(
        'scripts/sample-data.json',
        JSON.stringify(sampleData, null, 2)
      );
      console.log("Sample data created in scripts/sample-data.json");
    }

  } catch (error) {
    console.error("Error exporting data:", error);
  } finally {
    await prisma.$disconnect();
  }
}

exportPrismaData();
