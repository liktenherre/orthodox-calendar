/*
  Warnings:

  - You are about to drop the `SaintDay` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SaintImage` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "SaintDay";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "SaintImage";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "saint_days" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "month" INTEGER NOT NULL,
    "day" INTEGER NOT NULL,
    "scrapeYear" INTEGER NOT NULL,
    "lastScraped" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "saint_images" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "saintName" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "smallUrl" TEXT,
    "saintDayId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "saint_images_saintDayId_fkey" FOREIGN KEY ("saintDayId") REFERENCES "saint_days" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "saint_days_month_day_key" ON "saint_days"("month", "day");

-- CreateIndex
CREATE UNIQUE INDEX "saint_images_imageUrl_key" ON "saint_images"("imageUrl");
