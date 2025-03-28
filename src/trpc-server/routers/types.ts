export interface PrayerGoal {
  id: string;
  name: string;
  goal: string; // "Daily", "Weekly", etc.
  streak: number;
  completed: boolean;
  lastCompleted: string | null; // ISO date string
}

export interface PrayerRecord {
  date: string; // ISO date string (YYYY-MM-DD)
  completedGoals: string[]; // Array of prayer goal IDs completed on this date
  totalPrayerTime: number; // Total prayer time in seconds
}
