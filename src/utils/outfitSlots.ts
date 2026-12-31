import { CATEGORY_IDS } from '../constants/categories';
import type { Garment } from '../types/Garment';

/* Order in which the rows are shown and the garments are saved */
export const SLOTS = ['head', 'top', 'layer', 'bottom', 'shoes'] as const;

export type Slot = (typeof SLOTS)[number];

export type SlotSelection = Record<Slot, string | null>;

/* An undefined slot takes its default, null means the row was left empty on purpose */
export type SlotChoices = Partial<SlotSelection>;

export function slotOfGarment(garment: Garment): Slot | null {
  return SLOTS.find((slot) => CATEGORY_IDS[slot] === garment.categoryId) ?? null;
}

/* Every row can also be left empty */
export function slotOptions(garments: Garment[], slot: Slot): (string | null)[] {
  return [...garments.filter((garment) => slotOfGarment(garment) === slot).map((garment) => garment.id), null];
}

export function resolveSelection(garments: Garment[], choices: SlotChoices): SlotSelection {
  const selection = {} as SlotSelection;
  for (const slot of SLOTS) {
    const options = slotOptions(garments, slot);
    const choice = choices[slot];
    selection[slot] = choice !== undefined && options.includes(choice) ? choice : options[0];
  }
  return selection;
}

export function stepOption(options: (string | null)[], current: string | null, direction: 1 | -1): string | null {
  const index = options.indexOf(current);
  return options[(index + direction + options.length) % options.length];
}

export function randomSelection(garments: Garment[], random: () => number = Math.random): SlotSelection {
  const selection = {} as SlotSelection;
  for (const slot of SLOTS) {
    const ids = slotOptions(garments, slot).filter((id) => id !== null);
    selection[slot] = ids.length > 0 ? ids[Math.floor(random() * ids.length)] : null;
  }
  return selection;
}

/* Choices that reproduce a saved outfit, plus the garments that have no row */
export function choicesFromGarments(garments: Garment[]): { choices: SlotChoices; extraIds: string[] } {
  const choices: SlotChoices = { head: null, top: null, layer: null, bottom: null, shoes: null };
  const extraIds: string[] = [];
  for (const garment of garments) {
    const slot = slotOfGarment(garment);
    if (slot && !choices[slot]) choices[slot] = garment.id;
    else extraIds.push(garment.id);
  }
  return { choices, extraIds };
}
