import type { Garment } from '../types/Garment';

interface GarmentFilter {
  categoryId: string | null;
  search: string;
}

/* Lowercase without accents so that "cafe" finds "Café" */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function filterGarments(garments: Garment[], { categoryId, search }: GarmentFilter): Garment[] {
  const query = normalize(search);
  return garments.filter(
    (garment) =>
      (categoryId === null || garment.categoryId === categoryId) &&
      normalize(`${garment.name} ${garment.color.name}`).includes(query),
  );
}
