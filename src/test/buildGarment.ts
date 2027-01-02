import type { Garment } from '../types/Garment';

export const TIMESTAMP = '2026-12-30T12:00:00.000Z';

export function buildGarment(id: string, categoryId: string): Garment {
  return {
    id,
    name: id,
    categoryId,
    color: { name: 'Negro', hex: '#1C1C1E' },
    season: 'all',
    isFavorite: false,
    originalPhoto: `garments/${id}.jpg`,
    cutoutPhoto: null,
    enhancedPhoto: null,
    activeVersion: 'original',
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
  };
}
