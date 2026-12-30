import type { GarmentColor } from '../types/Garment';

export type Rgb = [number, number, number];

export const COLOR_PALETTE: GarmentColor[] = [
  { name: 'Negro', hex: '#1C1C1E' },
  { name: 'Blanco', hex: '#FFFFFF' },
  { name: 'Gris', hex: '#8C8E89' },
  { name: 'Azul marino', hex: '#1F2A44' },
  { name: 'Mezclilla', hex: '#3F5573' },
  { name: 'Azul', hex: '#2F5FC4' },
  { name: 'Azul claro', hex: '#A9BFD6' },
  { name: 'Verde bosque', hex: '#2F4A3F' },
  { name: 'Verde', hex: '#5F7A58' },
  { name: 'Beige', hex: '#B9B1A2' },
  { name: 'Café', hex: '#4B382F' },
  { name: 'Vino', hex: '#6E1F2F' },
  { name: 'Rojo', hex: '#C62F2F' },
  { name: 'Rosa', hex: '#E58FA8' },
  { name: 'Morado', hex: '#6B4A8C' },
  { name: 'Naranja', hex: '#E07B2F' },
  { name: 'Amarillo', hex: '#E8C53A' },
];

const WHITE = COLOR_PALETTE[1];
const BACKGROUND_THRESHOLD = 240;
const MIN_GARMENT_SHARE = 0.05;
const BUCKET_SIZE = 32;

function toRgb(hex: string): Rgb {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Rgb;
}

/* Weighted distance that follows human perception better than plain RGB */
function distance([r1, g1, b1]: Rgb, [r2, g2, b2]: Rgb): number {
  const redMean = (r1 + r2) / 2;
  const red = (2 + redMean / 256) * (r1 - r2) ** 2;
  const blue = (2 + (255 - redMean) / 256) * (b1 - b2) ** 2;
  return red + 4 * (g1 - g2) ** 2 + blue;
}

function nearestColor(rgb: Rgb): GarmentColor {
  return COLOR_PALETTE.reduce((best, color) =>
    distance(rgb, toRgb(color.hex)) < distance(rgb, toRgb(best.hex)) ? color : best,
  );
}

/* Finds the dominant color of a catalog photo, ignoring its white background */
export function detectColor(pixels: Rgb[]): GarmentColor | null {
  if (pixels.length === 0) return null;

  const garmentPixels = pixels.filter((pixel) => Math.min(...pixel) < BACKGROUND_THRESHOLD);
  if (garmentPixels.length < pixels.length * MIN_GARMENT_SHARE) return WHITE;

  const buckets = new Map<string, Rgb[]>();
  for (const pixel of garmentPixels) {
    const key = pixel.map((channel) => Math.floor(channel / BUCKET_SIZE)).join('-');
    const bucket = buckets.get(key);
    if (bucket) bucket.push(pixel);
    else buckets.set(key, [pixel]);
  }

  const dominant = [...buckets.values()].reduce((best, bucket) => (bucket.length > best.length ? bucket : best));
  const average = [0, 1, 2].map(
    (channel) => dominant.reduce((sum, pixel) => sum + pixel[channel], 0) / dominant.length,
  ) as Rgb;

  return nearestColor(average);
}
