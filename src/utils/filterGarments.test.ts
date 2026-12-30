import type { Garment } from '../types/Garment';
import { filterGarments } from './filterGarments';

const garment = (name: string, categoryId: string, colorName: string) =>
  ({ name, categoryId, color: { name: colorName, hex: '#000000' } }) as Garment;

const garments = [garment('Botas', 'shoes', 'Café'), garment('Camisa Oxford', 'top', 'Azul claro')];

describe('filterGarments', () => {
  it('filters by category', () => {
    expect(filterGarments(garments, { categoryId: 'top', search: '' })).toEqual([garments[1]]);
  });

  it('searches name and color ignoring accents and case', () => {
    expect(filterGarments(garments, { categoryId: null, search: 'CAFE' })).toEqual([garments[0]]);
    expect(filterGarments(garments, { categoryId: null, search: 'oxford' })).toEqual([garments[1]]);
  });
});
