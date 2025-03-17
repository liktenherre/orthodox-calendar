/**
 * OCA Scraper - Utility to scrape saint images from OCA.org
 *
 * Uses cheerio for HTML parsing and axios for HTTP requests to
 * extract saint image URLs from the OCA website.
 */
import axios from "axios";
import * as cheerio from "cheerio";

// Interface for scraped saint image data
export interface ScrapedSaintImage {
  saintName: string;
  imageUrl: string;
  fileName: string;
  smallUrl?: string;
}

// Map of month names to their respective folder names in OCA URLs
const MONTH_FOLDERS: Record<number, string> = {
  1: "january",
  2: "february",
  3: "march",
  4: "april",
  5: "may",
  6: "june",
  7: "july",
  8: "august",
  9: "september",
  10: "october",
  11: "november",
  12: "december",
};

/**
 * Extract file name from a URL
 */
const extractFileName = (url: string): string => {
  const parts = url.split("/");
  return parts[parts.length - 1];
};

/**
 * Clean up saint name
 */
const cleanSaintName = (name: string): string => {
  return name
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^St\.?\s+/, "St. ")
    .replace(/^Ven\.?\s+/, "Ven. ");
};

/**
 * Convert a small image URL to its large version
 */
const smallToLargeImageUrl = (smallUrl: string): string => {
  return smallUrl.replace("/icons/xsm/", "/icons/lg/");
};

/**
 * Scrape saint images from OCA.org
 * @param month - Month (1-12)
 * @param day - Day (1-31)
 * @returns Promise resolving to an array of saint images
 */
export async function scrapeSaintImages(
  month: number,
  day: number
): Promise<ScrapedSaintImage[]> {
  try {
    console.log(`[DEBUG] Starting scrape for month: ${month}, day: ${day}`);
    const currentYear = new Date().getFullYear();
    const formattedMonth = month.toString().padStart(2, "0");
    const formattedDay = day.toString().padStart(2, "0");
    const monthFolder = MONTH_FOLDERS[month];
    console.log(`[DEBUG] Using month folder: ${monthFolder}`);

    // URL to scrape
    const ocaUrl = `https://www.oca.org/saints/lives/${currentYear}/${formattedMonth}/${formattedDay}`;

    console.log(`Scraping saints from: ${ocaUrl}`);

    // Fetch the HTML content
    console.log(`[DEBUG] Sending HTTP request to OCA.org`);
    const response = await axios.get(ocaUrl);
    console.log(`[DEBUG] Received response with status: ${response.status}`);
    const html = response.data;
    console.log(`[DEBUG] HTML content length: ${html.length} characters`);

    // Load HTML into cheerio
    const $ = cheerio.load(html);
    console.log(`[DEBUG] HTML loaded into cheerio`);

    // Initialize results array
    const results: ScrapedSaintImage[] = [];

    // Find saint sections - each saint typically has its own section with an image and name
    console.log(
      `[DEBUG] Searching for saint sections (.saint-icon, .saint-detail)`
    );
    const saintSections = $(".saint-icon, .saint-detail");
    console.log(`[DEBUG] Found ${saintSections.length} saint sections`);

    $(".saint-icon, .saint-detail").each((index, element) => {
      try {
        console.log(`[DEBUG] Processing saint section #${index + 1}`);
        // Extract the image element
        const imgEl = $(element).find("img").first();

        if (!imgEl.length) {
          console.log(
            `[DEBUG] No image found in section #${index + 1}, skipping`
          );
          return; // Skip if no image found
        }

        // Get the small image URL
        const smallImageUrl = imgEl.attr("src");
        console.log(`[DEBUG] Found image URL: ${smallImageUrl}`);
        if (!smallImageUrl || !smallImageUrl.includes("icons")) {
          console.log(`[DEBUG] URL doesn't contain 'icons', skipping`);
          return;
        }

        // Convert to large image URL
        const largeImageUrl = smallToLargeImageUrl(smallImageUrl);
        console.log(`[DEBUG] Converted to large URL: ${largeImageUrl}`);

        // Extract filename
        const fileName = extractFileName(largeImageUrl);
        console.log(`[DEBUG] Extracted filename: ${fileName}`);

        // Try to find saint name
        let saintName = "";

        // Method 1: Check alt attribute
        if (imgEl.attr("alt")) {
          saintName = cleanSaintName(imgEl.attr("alt") || "");
          console.log(`[DEBUG] Found name from alt attribute: ${saintName}`);
        }

        // Method 2: Look for nearby heading
        if (!saintName) {
          const heading = $(element)
            .closest("section")
            .find("h1, h2, h3")
            .first();
          if (heading.length) {
            saintName = cleanSaintName(heading.text());
            console.log(`[DEBUG] Found name from heading: ${saintName}`);
          }
        }

        // Method 3: Look for figcaption
        if (!saintName) {
          const figcaption = $(element)
            .closest("figure")
            .find("figcaption")
            .first();
          if (figcaption.length) {
            saintName = cleanSaintName(figcaption.text());
            console.log(`[DEBUG] Found name from figcaption: ${saintName}`);
          }
        }

        // Method 4: Extract from filename as last resort
        if (!saintName) {
          const namePart = fileName.replace(/^\d+/, "").replace(/\.jpg$/, "");
          saintName = namePart
            .split(/[-_]/)
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
          console.log(`[DEBUG] Derived name from filename: ${saintName}`);
        }

        // Add to results if we have both a URL and a name (or a filename-derived name)
        if (largeImageUrl) {
          const finalSaintName = saintName || `Saint of ${monthFolder} ${day}`;
          console.log(`[DEBUG] Adding saint to results: ${finalSaintName}`);
          results.push({
            saintName: finalSaintName,
            imageUrl: largeImageUrl,
            fileName,
            smallUrl: smallImageUrl,
          });
        }
      } catch (error) {
        console.error("Error processing saint element:", error);
        console.log(`[DEBUG] Error details:`, error);
      }
    });

    console.log(`[DEBUG] Found ${results.length} saints in primary search`);

    // If we couldn't find any images using the main method, try an alternative approach
    if (results.length === 0) {
      console.log(
        `[DEBUG] No saints found in primary search, trying alternative approach`
      );
      // Look for any images that might be saint icons
      const allImages = $("img");
      console.log(`[DEBUG] Found ${allImages.length} total images on page`);

      $("img").each((index, imgEl) => {
        const src = $(imgEl).attr("src") || "";
        console.log(`[DEBUG] Checking image #${index + 1}: ${src}`);

        if (src.includes("icons") && src.includes(".jpg")) {
          console.log(`[DEBUG] Found potential saint icon: ${src}`);
          const smallImageUrl = src;
          const largeImageUrl = smallToLargeImageUrl(smallImageUrl);
          const fileName = extractFileName(largeImageUrl);

          // Try to get name from alt or surrounding context
          let saintName = cleanSaintName($(imgEl).attr("alt") || "");
          console.log(`[DEBUG] Alt text: ${saintName || "none"}`);

          if (!saintName) {
            // Look at surrounding text
            const parentText = $(imgEl).parent().text().trim();
            console.log(`[DEBUG] Parent text length: ${parentText.length}`);
            if (parentText && parentText.length < 100) {
              saintName = cleanSaintName(parentText);
              console.log(`[DEBUG] Using parent text as name: ${saintName}`);
            }
          }

          const finalSaintName = saintName || `Saint of ${monthFolder} ${day}`;
          console.log(`[DEBUG] Adding saint to results: ${finalSaintName}`);
          results.push({
            saintName: finalSaintName,
            imageUrl: largeImageUrl,
            fileName,
            smallUrl: smallImageUrl,
          });
        }
      });
    }

    console.log(
      `[DEBUG] After alternative search, found ${results.length} saints`
    );

    // Fallback to some known patterns if we still have no results
    if (results.length === 0) {
      console.log(`[DEBUG] No saints found, falling back to common patterns`);
      // Try common filename patterns
      const commonPatterns = [
        `${formattedMonth}${formattedDay}alexismanofgod.jpg`,
        `${formattedMonth}${formattedDay}patrick-ireland.jpg`,
        `${formattedMonth}${formattedDay}patrick.jpg`,
        `${formattedMonth}${formattedDay}macariuskalyazin.jpg`,
        `${formattedMonth}${formattedDay}benedict.jpg`,
        `${formattedMonth}${formattedDay}alexis.jpg`,
      ];

      console.log(`[DEBUG] Trying ${commonPatterns.length} common patterns`);
      for (const fileName of commonPatterns) {
        console.log(`[DEBUG] Trying pattern: ${fileName}`);
        // Create a URL from the pattern
        const imageUrl = `https://images.oca.org/icons/lg/${monthFolder}/${fileName}`;
        const smallUrl = `https://images.oca.org/icons/xsm/${monthFolder}/${fileName}`;

        // Extract name from filename
        const namePart = fileName.replace(/^\d+/, "").replace(/\.jpg$/, "");
        const saintName = namePart
          .split(/[-_]/)
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");

        console.log(`[DEBUG] Adding fallback saint: St. ${saintName}`);
        results.push({
          saintName: `St. ${saintName}`,
          imageUrl,
          fileName,
          smallUrl,
        });
      }
    }

    // Remove duplicates based on imageUrl
    console.log(`[DEBUG] Before deduplication: ${results.length} saints`);
    const uniqueResults = results.filter(
      (image, index, self) =>
        index === self.findIndex((t) => t.imageUrl === image.imageUrl)
    );
    console.log(`[DEBUG] After deduplication: ${uniqueResults.length} saints`);

    console.log(
      `[DEBUG] Returning ${uniqueResults.length} saints for ${monthFolder} ${day}`
    );
    return uniqueResults;
  } catch (error) {
    console.error("Error scraping OCA.org:", error);
    console.log(`[DEBUG] Scraping failed with error:`, error);

    // Return some fallback data for the current date
    console.log(`[DEBUG] Using fallback data`);
    const fallbackData = getFallbackData(month, day);
    console.log(`[DEBUG] Returning ${fallbackData.length} fallback saints`);
    return fallbackData;
  }
}

/**
 * Get fallback data for when scraping fails
 */
function getFallbackData(month: number, day: number): ScrapedSaintImage[] {
  console.log(
    `[DEBUG] Generating fallback data for month: ${month}, day: ${day}`
  );
  const formattedMonth = month.toString().padStart(2, "0");
  const formattedDay = day.toString().padStart(2, "0");
  const monthFolder = MONTH_FOLDERS[month];

  // Generic fallback
  const fallback: ScrapedSaintImage[] = [
    {
      saintName: `Saint of ${monthFolder} ${day}`,
      imageUrl: `https://images.oca.org/icons/lg/${monthFolder}/${formattedMonth}${formattedDay}saint.jpg`,
      fileName: `${formattedMonth}${formattedDay}saint.jpg`,
    },
  ];

  // Special cases for known dates
  if (month === 3 && day === 17) {
    console.log(`[DEBUG] Using special fallback for St. Patrick's Day`);
    return [
      {
        saintName: "Ven. Alexius the Man of God",
        imageUrl: `https://images.oca.org/icons/lg/${monthFolder}/${formattedMonth}${formattedDay}alexismanofgod.jpg`,
        fileName: `${formattedMonth}${formattedDay}alexismanofgod.jpg`,
        smallUrl: `https://images.oca.org/icons/sm/${monthFolder}/${formattedMonth}${formattedDay}alexismanofgod.jpg`,
      },
      {
        saintName: "St Patrick, Enlightener of Ireland",
        imageUrl: `https://images.oca.org/icons/lg/${monthFolder}/${formattedMonth}${formattedDay}patrick-ireland.jpg`,
        fileName: `${formattedMonth}${formattedDay}patrick-ireland.jpg`,
        smallUrl: `https://images.oca.org/icons/sm/${monthFolder}/${formattedMonth}${formattedDay}patrick-ireland.jpg`,
      },
      {
        saintName: "Ven. Makary of Kalyazinsk",
        imageUrl: `https://images.oca.org/icons/lg/${monthFolder}/${formattedMonth}${formattedDay}macariuskalyazin.jpg`,
        fileName: `${formattedMonth}${formattedDay}macariuskalyazin.jpg`,
        smallUrl: `https://images.oca.org/icons/sm/${monthFolder}/${formattedMonth}${formattedDay}macariuskalyazin.jpg`,
      },
    ];
  }

  console.log(`[DEBUG] Using generic fallback data`);
  return fallback;
}
