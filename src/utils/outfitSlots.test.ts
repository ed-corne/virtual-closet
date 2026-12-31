import { CATEGORY_IDS } from '../constants/categories';
import type { Garment } from '../types/Garment';
import { choicesFromGarments, randomSelection, resolveSelection, slotOptions, stepOption } from './outfitSlots';

const garment = (id: string, categoryId: string) => ({ id, categoryId }) as Garment;

const garments = [garment('shirt', CATEGORY_IDS.top), garment('tee', CATEGORY_IDS.top), garment('cap', CATEGORY_IDS.head)];

describe('outfitSlots', () => {
  it('takes the first garment by default and respects an empty row', () => {
    expect(resolveSelection(garments, { head: null })).toMatchObject({ head: null, top: 'shirt', bottom: null });
  });

  it('cycles through the garments and the empty option', () => {
    const options = slotOptions(garments, 'top');
    expect(stepOption(options, 'tee', 1)).toBeNull();
    expect(stepOption(options, 'shirt', -1)).toBeNull();
    expect(stepOption(options, null, 1)).toBe('shirt');
  });

  it('picks random garments', () => {
    expect(randomSelection(garments, () => 0.99)).toMatchObject({ top: 'tee', head: 'cap', shoes: null });
  });

  it('keeps garments without a row when rebuilding an outfit', () => {
    const bag = garment('bag', 'accessories');
    expect(choicesFromGarments([garments[0], bag])).toMatchObject({ choices: { top: 'shirt' }, extraIds: ['bag'] });
  });
});
