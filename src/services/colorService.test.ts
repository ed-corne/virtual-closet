import { detectColor, type Rgb } from './colorService';

const fill = (pixel: Rgb, count: number): Rgb[] => Array.from({ length: count }, () => pixel);
const background = fill([255, 255, 255], 70);

describe('colorService', () => {
  it('ignores the white background', () => {
    expect(detectColor([...background, ...fill([168, 191, 214], 30)])?.name).toBe('Azul claro');
  });

  it('picks the dominant color of the garment', () => {
    expect(detectColor([...background, ...fill([28, 28, 30], 25), ...fill([198, 47, 47], 5)])?.name).toBe('Negro');
  });

  it('suggests white when almost everything is white', () => {
    expect(detectColor(fill([252, 252, 252], 100))?.name).toBe('Blanco');
  });

  it('returns null without pixels', () => {
    expect(detectColor([])).toBeNull();
  });
});
