/**
 * @jest-environment node
 */
import { CATEGORY_IDS } from '../constants/categories';
import { migrateDatabase } from '../database/migrations';
import { createTestDatabase } from '../database/testDatabase';
import { createGarmentRepository } from '../repositories/garmentRepository';
import { createOutfitRepository } from '../repositories/outfitRepository';
import type { Garment } from '../types/Garment';
import { createOutfitService } from './outfitService';

jest.mock('expo-file-system', () => ({}));

const TIMESTAMP = '2026-12-30T12:00:00.000Z';

function buildGarment(id: string, categoryId: string): Garment {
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

async function setup() {
  const database = createTestDatabase();
  await migrateDatabase(database);

  let nextId = 0;
  const generateId = () => `id-${(nextId += 1)}`;
  const garmentRepository = createGarmentRepository(database);
  await garmentRepository.insert(buildGarment('shirt', CATEGORY_IDS.top));
  await garmentRepository.insert(buildGarment('jeans', CATEGORY_IDS.bottom));
  await garmentRepository.insert(buildGarment('boots', CATEGORY_IDS.shoes));

  const service = createOutfitService({
    repository: createOutfitRepository(database, generateId),
    garmentRepository,
    generateId,
    now: () => TIMESTAMP,
  });
  const draft = { name: ' Lunes ', occasion: 'work' as const, garmentIds: ['shirt', 'jeans'] };
  return { service, garmentRepository, draft };
}

const idsOf = (garments?: Garment[]) => garments?.map((garment) => garment.id);

describe('outfitService', () => {
  it('saves an outfit without head or layer keeping the order', async () => {
    const { service, draft } = await setup();
    const id = await service.create(draft);
    const outfit = await service.findById(id);
    expect(outfit?.name).toBe('Lunes');
    expect(idsOf(outfit?.garments)).toEqual(['shirt', 'jeans']);
  });

  it('rejects an outfit without garments', async () => {
    const { service, draft } = await setup();
    await expect(service.create({ ...draft, garmentIds: [] })).rejects.toThrow('Elige al menos una prenda.');
  });

  it('replaces the garments when editing', async () => {
    const { service, draft } = await setup();
    const id = await service.create(draft);
    await service.update(id, { ...draft, garmentIds: ['shirt', 'boots'] });
    expect(idsOf((await service.findById(id))?.garments)).toEqual(['shirt', 'boots']);
  });

  it('keeps deleted garments in saved outfits but not as companions', async () => {
    const { service, draft, garmentRepository } = await setup();
    const id = await service.create(draft);
    await garmentRepository.softDelete('jeans', TIMESTAMP);
    expect(idsOf((await service.findById(id))?.garments)).toEqual(['shirt', 'jeans']);
    expect((await service.relatedTo('shirt')).companions).toEqual([]);
  });

  it('hides a deleted outfit', async () => {
    const { service, draft } = await setup();
    await service.remove(await service.create(draft));
    expect(await service.list()).toEqual([]);
  });
});
