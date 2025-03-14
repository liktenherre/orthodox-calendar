/**
 * Type definitions for the Orthocal API
 * Based on https://orthocal.info/api-docs.json
 */

export type DaySchema = {
  pascha_distance: number;
  julian_day_number: number;
  year: number;
  month: number;
  day: number;
  weekday: number;
  tone: number;
  titles: string[];
  summary_title: string;
  feast_level: number;
  feast_level_description: string;
  feasts: string[];
  fast_level: number;
  fast_level_desc: string;
  fast_exception: number;
  fast_exception_desc: string;
  saints: string[];
  service_notes: string[];
  abbreviated_reading_indices: number[];
  readings: ReadingSchema[];
  stories: StorySchema[];
};

export type ReadingSchema = {
  source: string;
  book: string;
  description: string;
  display: string;
  short_display: string;
  passage?: VerseSchema[];
};

export type VerseSchema = {
  book: string;
  chapter: number;
  verse: number;
  content: string;
  paragraph_start: boolean;
};

export type StorySchema = {
  title: string;
  story: string;
};

export type DaySchemaLite = {
  pascha_distance: number;
  julian_day_number: number;
  year: number;
  month: number;
  day: number;
  weekday: number;
  tone: number;
  titles: string[];
  summary_title: string;
  feast_level: number;
  feast_level_description: string;
  feasts: string[];
  fast_level: number;
  fast_level_desc: string;
  fast_exception: number;
  fast_exception_desc: string;
  saints: string[];
  service_notes: string[];
  abbreviated_reading_indices: number[];
  readings: ReadingSchemaLite[];
};

export type ReadingSchemaLite = {
  source: string;
  book: string;
  description: string;
  display: string;
  short_display: string;
  passage: null;
};
