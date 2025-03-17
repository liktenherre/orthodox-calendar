-- CreateTable
CREATE TABLE "SaintDay" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "month" INTEGER NOT NULL,
    "day" INTEGER NOT NULL,
    "scrapeYear" INTEGER NOT NULL,
    "lastScraped" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SaintImage" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "saintName" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "smallUrl" TEXT,
    "saintDayId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SaintImage_saintDayId_fkey" FOREIGN KEY ("saintDayId") REFERENCES "SaintDay" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "SaintDay_month_day_key" ON "SaintDay"("month", "day");

-- CreateIndex
CREATE UNIQUE INDEX "SaintImage_imageUrl_key" ON "SaintImage"("imageUrl");
