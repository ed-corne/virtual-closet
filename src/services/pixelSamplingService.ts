import { AlphaType, ColorType, Skia } from '@shopify/react-native-skia';

import type { Rgb } from './colorService';

const SAMPLES_PER_SIDE = 40;

/* Reads a grid of pixels instead of the whole photo to keep memory low */
export async function samplePixels(uri: string): Promise<Rgb[]> {
  const image = Skia.Image.MakeImageFromEncoded(await Skia.Data.fromURI(uri));
  if (!image) return [];

  const info = { width: 1, height: 1, colorType: ColorType.RGBA_8888, alphaType: AlphaType.Unpremul };
  const pixels: Rgb[] = [];

  for (let row = 0; row < SAMPLES_PER_SIDE; row += 1) {
    for (let column = 0; column < SAMPLES_PER_SIDE; column += 1) {
      const x = Math.floor(((column + 0.5) * image.width()) / SAMPLES_PER_SIDE);
      const y = Math.floor(((row + 0.5) * image.height()) / SAMPLES_PER_SIDE);
      const data = image.readPixels(x, y, info);
      if (data && data[3] > 0) pixels.push([data[0], data[1], data[2]]);
    }
  }
  return pixels;
}
