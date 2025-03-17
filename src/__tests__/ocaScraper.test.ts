import axios from "axios";
import cheerio from "cheerio";
import { scrapeSaintImages, ScrapedSaintImage } from "../utils/ocaScraper";

// Mock axios to prevent actual network requests
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("OCA Scraper Tests", () => {
  // Reset all mocks after each test
  afterEach(() => {
    jest.resetAllMocks();
  });

  test("should scrape March 17 (St. Patrick)", async () => {
    // Mock HTML for March 17 - St. Patrick's Day
    const mockHtml = `
      <div class="saint-icon">
        <img src="https://images.oca.org/icons/xsm/march/0317patrick-ireland.jpg" alt="St. Patrick of Ireland">
      </div>
      <div class="saint-detail">
        <img src="https://images.oca.org/icons/xsm/march/0317alexismanofgod.jpg" alt="Venerable Alexius the Man of God">
      </div>
    `;

    // Set up the axios mock to return our test HTML
    mockedAxios.get.mockResolvedValueOnce({ data: mockHtml });

    // Call the function with March 17
    const results = await scrapeSaintImages(3, 17);

    // Verify axios was called with the correct URL
    expect(mockedAxios.get).toHaveBeenCalledWith(
      expect.stringContaining("https://www.oca.org/saints/lives/")
    );
    expect(mockedAxios.get).toHaveBeenCalledWith(
      expect.stringContaining("/03/17")
    );

    // Verify results contain expected saints
    expect(results.length).toBeGreaterThanOrEqual(2);

    // Look for St. Patrick
    const patrickImage = results.find(
      (image) =>
        image.saintName.toLowerCase().includes("patrick") ||
        image.fileName.includes("patrick")
    );
    expect(patrickImage).toBeTruthy();
    expect(patrickImage?.imageUrl).toContain(
      "lg/march/0317patrick-ireland.jpg"
    );

    // Look for Alexius
    const alexiusImage = results.find(
      (image) =>
        image.saintName.toLowerCase().includes("alexius") ||
        image.saintName.toLowerCase().includes("alexis") ||
        image.fileName.includes("alexis")
    );
    expect(alexiusImage).toBeTruthy();
    expect(alexiusImage?.imageUrl).toContain("lg/march/0317alexismanofgod.jpg");
  });

  test("should scrape December 25 (Nativity)", async () => {
    // Mock HTML for December 25 - Nativity of Christ
    const mockHtml = `
      <div class="saint-icon">
        <img src="https://images.oca.org/icons/xsm/december/1225nativityofchrist.jpg" alt="The Nativity of our Lord God and Savior Jesus Christ">
      </div>
    `;

    // Set up the axios mock to return our test HTML
    mockedAxios.get.mockResolvedValueOnce({ data: mockHtml });

    // Call the function with December 25
    const results = await scrapeSaintImages(12, 25);

    // Verify axios was called with the correct URL
    expect(mockedAxios.get).toHaveBeenCalledWith(
      expect.stringContaining("/12/25")
    );

    // Verify results contain Nativity
    expect(results.length).toBeGreaterThanOrEqual(1);

    const nativityImage = results.find(
      (image) =>
        image.saintName.toLowerCase().includes("nativity") ||
        image.fileName.includes("nativity")
    );
    expect(nativityImage).toBeTruthy();
    expect(nativityImage?.imageUrl).toContain(
      "lg/december/1225nativityofchrist.jpg"
    );
  });

  test("should scrape August 6 (Transfiguration)", async () => {
    // Mock HTML for August 6 - Transfiguration
    const mockHtml = `
      <div class="saint-detail">
        <img src="https://images.oca.org/icons/xsm/august/0806transfiguration.jpg" alt="The Holy Transfiguration of our Lord God and Savior Jesus Christ">
      </div>
    `;

    // Set up the axios mock to return our test HTML
    mockedAxios.get.mockResolvedValueOnce({ data: mockHtml });

    // Call the function with August 6
    const results = await scrapeSaintImages(8, 6);

    // Verify axios was called with the correct URL
    expect(mockedAxios.get).toHaveBeenCalledWith(
      expect.stringContaining("/08/06")
    );

    // Verify results contain Transfiguration
    expect(results.length).toBeGreaterThanOrEqual(1);

    const transfigurationImage = results.find(
      (image) =>
        image.saintName.toLowerCase().includes("transfiguration") ||
        image.fileName.includes("transfiguration")
    );
    expect(transfigurationImage).toBeTruthy();
    expect(transfigurationImage?.imageUrl).toContain(
      "lg/august/0806transfiguration.jpg"
    );
  });

  test("should handle HTML with no saint images", async () => {
    // Mock HTML with no relevant images
    const mockHtml = `
      <div class="content">
        <p>Some text without any saint images</p>
        <img src="https://example.com/not-a-saint.jpg" alt="Not a saint image">
      </div>
    `;

    // Set up the axios mock to return our test HTML
    mockedAxios.get.mockResolvedValueOnce({ data: mockHtml });

    // Call the function with a random date (e.g., January 2)
    const results = await scrapeSaintImages(1, 2);

    // Function should return fallback data if no saints are found
    expect(results.length).toBeGreaterThanOrEqual(1);

    // Fallback data should have some kind of saint name and URL
    expect(results[0].saintName).toBeTruthy();
    expect(results[0].imageUrl).toContain("icons/lg/");
  });

  test("should handle network errors and return fallback data", async () => {
    // Mock axios to throw an error
    mockedAxios.get.mockRejectedValueOnce(new Error("Network error"));

    // Call the function with a date
    const results = await scrapeSaintImages(5, 15);

    // Verify axios was called
    expect(mockedAxios.get).toHaveBeenCalled();

    // Function should not throw and should return fallback data
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].saintName).toBeTruthy();
    expect(results[0].imageUrl).toContain("icons/lg/");
  });

  test("should extract saint names from various HTML elements", async () => {
    // Mock HTML with various ways that saint names might appear
    const mockHtml = `
      <div class="saint-icon">
        <img src="https://images.oca.org/icons/xsm/january/0101basil.jpg" alt="St. Basil the Great">
      </div>
      <div class="saint-detail">
        <section>
          <h2>St. Gregory of Nyssa</h2>
          <img src="https://images.oca.org/icons/xsm/january/0101gregory.jpg">
        </section>
      </div>
      <figure>
        <img src="https://images.oca.org/icons/xsm/january/0101john.jpg">
        <figcaption>St. John Chrysostom</figcaption>
      </figure>
    `;

    // Set up the axios mock to return our test HTML
    mockedAxios.get.mockResolvedValueOnce({ data: mockHtml });

    // Call the function with January 1
    const results = await scrapeSaintImages(1, 1);

    // Verify results contain all three saints
    expect(results.length).toBeGreaterThanOrEqual(3);

    // Find each saint by name or filename
    const basil = results.find(
      (img) =>
        img.saintName.toLowerCase().includes("basil") ||
        img.fileName.includes("basil")
    );
    const gregory = results.find(
      (img) =>
        img.saintName.toLowerCase().includes("gregory") ||
        img.fileName.includes("gregory")
    );
    const john = results.find(
      (img) =>
        img.saintName.toLowerCase().includes("john") ||
        img.fileName.includes("john")
    );

    expect(basil).toBeTruthy();
    expect(gregory).toBeTruthy();
    expect(john).toBeTruthy();

    // Check that names were extracted correctly
    expect(basil?.saintName).toContain("Basil");
    expect(gregory?.saintName).toContain("Gregory");
    expect(john?.saintName).toContain("John");
  });
});
