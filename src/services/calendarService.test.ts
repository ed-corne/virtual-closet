/**
 * @jest-environment node
 */
import { CATEGORY_IDS } from '../constants/categories';
import { migrateDatabase } from '../database/migrations';
import { createTestDatabase } from '../database/testDatabase';
import { createCalendarRepository } from '../repositories/calendarRepository';
import { createGarmentRepository } from '../repositories/garmentRepository';
import { createOutfitRepository } from '../repositories/outfitRepository';
import { buildGarment, TIMESTAMP } from '../test/buildGarment';
import { createCalendarService } from './calendarService';
import { createOutfitService } from './outfitService';

jest.mock('expo-file-system', () => ({}));

const TODAY = '2027-01-10';

async function setup() {
  const database = createTestDatabase();
  await migrateDatabase(database);

  let nextId = 0;
  const generateId = () => `id-${(nextId += 1)}`;
  const shared = { generateId, now: () => TIMESTAMP, today: () => TODAY };
  const garmentRepository = createGarmentRepository(database);
  await garmentRepository.insert(buildGarment('shirt', CATEGORY_IDS.top));

  const outfitRepository = createOutfitRepository(database, generateId);
  const outfitService = createOutfitService({ ...shared, repository: outfitRepository, garmentRepository });
  const service = createCalendarService({
    ...shared,
    repository: createCalendarRepository(database, generateId),
    outfitRepository,
  });
  const createOutfit = (name: string) => outfitService.create({ name, occasion: 'casual', garmentIds: ['shirt'] });
  return { service, outfitService, createOutfit };
}

const summarize = async (service: Awaited<ReturnType<typeof setup>>['service']) =>
  (await service.list()).map((day) => [day.date, day.outfit.name]);

describe('calendarService', () => {
  it('keeps a single outfit per date', async () => {
    const { service, createOutfit } = await setup();
    await service.assign(TODAY, await createOutfit('Uno'));
    await service.assign(TODAY, await createOutfit('Dos'));
    expect(await summarize(service)).toEqual([[TODAY, 'Dos']]);
  });

  it('clears a date', async () => {
    const { service, createOutfit } = await setup();
    await service.assign(TODAY, await createOutfit('Uno'));
    await service.clear(TODAY);
    expect(await service.list()).toEqual([]);
  });

  it('counts only the days before today', async () => {
    const { service, createOutfit } = await setup();
    const id = await createOutfit('Uno');
    for (const date of ['2027-01-08', '2027-01-03', TODAY, '2027-01-12']) await service.assign(date, id);
    expect(await service.usageOf('shirt')).toEqual({ timesWorn: 2, lastWorn: '2027-01-08' });
  });

  it('keeps the past of a deleted outfit and frees today onwards', async () => {
    const { service, outfitService, createOutfit } = await setup();
    const id = await createOutfit('Uno');
    for (const date of ['2027-01-09', TODAY, '2027-01-11']) await service.assign(date, id);
    await outfitService.remove(id);
    expect(await summarize(service)).toEqual([['2027-01-09', 'Uno']]);
    await expect(service.assign(TODAY, id)).rejects.toThrow('El outfit ya no existe.');
  });
});
