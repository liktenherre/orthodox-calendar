import { scrapeSaintImages, ScrapedSaintImage } from "@/utils/ocaScraper";
import prisma from "~/prisma/prismaClient";

export interface SaintImageData {
  saintName: string;
  imageUrl: string;
  fileName: string;
  smallUrl?: string;
}

export class SaintImageService {
  /**
   * Get saint images for a specific day
   */
  async getSaintImagesForDay(
    month: number,
    day: number
  ): Promise<SaintImageData[]> {
    try {
      // Find the day entry
      const saintDay = await prisma.saintDay.findUnique({
        where: { month_day: { month, day } },
        include: { saintImages: true },
      });

      if (!saintDay) {
        // No data found, try to scrape
        return await this.scrapeSaintImages(month, day);
      }

      // If data is more than 30 days old, refresh it
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      if (saintDay.lastScraped < thirtyDaysAgo) {
        // Data is old, refresh it
        return await this.scrapeSaintImages(month, day);
      }

      return saintDay.saintImages.map((img) => ({
        saintName: img.saintName,
        imageUrl: img.imageUrl,
        fileName: img.fileName,
        smallUrl: img.smallUrl || undefined,
      }));
    } catch (error) {
      console.error("Error getting saint images:", error);
      return [];
    }
  }

  /**
   * Scrape saint images from OCA.org
   */
  async scrapeSaintImages(
    month: number,
    day: number
  ): Promise<SaintImageData[]> {
    try {
      // Use the OCA scraper utility
      const scrapedImages = await scrapeSaintImages(month, day);

      // Save to database
      await this.saveSaintImages(month, day, scrapedImages);

      return scrapedImages;
    } catch (error) {
      console.error("Error scraping saint images:", error);
      return [];
    }
  }

  /**
   * Save saint images to database
   */
  private async saveSaintImages(
    month: number,
    day: number,
    images: SaintImageData[]
  ): Promise<void> {
    try {
      // Get or create the day entry
      const saintDay = await prisma.saintDay.upsert({
        where: {
          month_day: { month, day },
        },
        update: {
          lastScraped: new Date(),
          scrapeYear: new Date().getFullYear(),
        },
        create: {
          month,
          day,
          lastScraped: new Date(),
          scrapeYear: new Date().getFullYear(),
        },
      });

      // Delete existing images for this day
      await prisma.saintImage.deleteMany({
        where: { saintDayId: saintDay.id },
      });

      // Add new images
      for (const image of images) {
        await prisma.saintImage.create({
          data: {
            saintName: image.saintName,
            imageUrl: image.imageUrl,
            fileName: image.fileName,
            smallUrl: image.smallUrl,
            saintDay: { connect: { id: saintDay.id } },
          },
        });
      }
    } catch (error) {
      console.error("Error saving saint images:", error);
    }
  }
}

// Export a singleton instance
export const saintImageService = new SaintImageService();
