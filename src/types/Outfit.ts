import type { Garment } from './Garment';

export type Occasion = 'work' | 'casual' | 'night';

export interface Outfit {
  id: string;
  name: string;
  occasion: Occasion;
  garments: Garment[];
  createdAt: string;
  updatedAt: string;
}

export interface OutfitDraft {
  name: string;
  occasion: Occasion | null;
  garmentIds: string[];
}

export type OutfitRecord = Omit<Outfit, 'garments'> & { garmentIds: string[] };
