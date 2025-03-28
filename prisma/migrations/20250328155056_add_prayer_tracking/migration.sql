-- CreateTable
CREATE TABLE "PrayerGoal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "streak" INTEGER NOT NULL DEFAULT 0,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "lastCompleted" TEXT
);

-- CreateTable
CREATE TABLE "PrayerRecord" (
    "date" TEXT NOT NULL PRIMARY KEY,
    "completedGoals" TEXT NOT NULL,
    "totalPrayerTime" INTEGER NOT NULL DEFAULT 0
);
