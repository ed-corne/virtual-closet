import type { Outfit } from './Outfit';

export interface CalendarEntry {
  date: string;
  outfitId: string;
}

export interface CalendarDay {
  date: string;
  outfit: Outfit;
}

export interface GarmentUsage {
  timesWorn: number;
  lastWorn: string | null;
}
