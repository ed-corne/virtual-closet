export type Season = 'all' | 'spring' | 'summer' | 'autumn' | 'winter';

export type PhotoVersion = 'original' | 'cutout' | 'enhanced';

export interface GarmentColor {
  hex: string;
  name: string;
}

export interface Garment {
  id: string;
  name: string;
  categoryId: string;
  color: GarmentColor;
  season: Season;
  isFavorite: boolean;
  originalPhoto: string;
  cutoutPhoto: string | null;
  enhancedPhoto: string | null;
  activeVersion: PhotoVersion;
  createdAt: string;
  updatedAt: string;
}

export interface GarmentDraft {
  name: string;
  categoryId: string | null;
  color: GarmentColor | null;
  season: Season;
  photoUri: string | null;
}
