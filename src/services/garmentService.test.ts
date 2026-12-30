/**
 * @jest-environment node
 */
import type { Database, SqlValue } from '../database/Database';
import { migrateDatabase } from '../database/migrations';
import { createCategoryRepository } from '../repositories/categoryRepository';
import { createGarmentRepository } from '../repositories/garmentRepository';
import type { GarmentDraft } from '../types/Garment';
import { createGarmentService } from './garmentService';
import type { ImageStorageService } from './imageStorageService';

const { DatabaseSync } = jest.requireActual('node:sqlite');

jest.mock('expo-file-system', () => ({}));

/* Runs the real SQL on an in memory database */
function createTestDatabase(): Database {
  const sqlite = new DatabaseSync(':memory:');
  return {
    execAsync: async (source) => sqlite.exec(source),
    runAsync: async (source, params: SqlValue[]) => sqlite.prepare(source).run(...params),
    getAllAsync: async (source, params) => sqlite.prepare(source).all(...params),
    getFirstAsync: async (source, params) => sqlite.prepare(source).get(...params) ?? null,
  };
}

async function setup() {
  const database = createTestDatabase();
  await migrateDatabase(database);

  const imageStorage: ImageStorageService = {
    save: jest.fn(async (_uri: string, photoId: string) => `garments/${photoId}.jpg`),
    resolve: (path) => `file:///documents/${path}`,
    remove: jest.fn(),
  };
  let nextId = 0;
  const service = createGarmentService({
    repository: createGarmentRepository(database),
    imageStorage,
    generateId: () => `id-${(nextId += 1)}`,
    now: () => '2026-12-30T12:00:00.000Z',
  });
  const [category] = await createCategoryRepository(database).list();
  const draft: GarmentDraft = {
    name: '  Gorra clásica ',
    categoryId: category.id,
    color: { name: 'Verde bosque', hex: '#2F4A3F' },
    season: 'all',
    photoUri: 'file:///cache/photo.jpg',
  };
  return { database, imageStorage, service, draft };
}

describe('garmentService', () => {
  it('seeds the six categories only once', async () => {
    const { database } = await setup();
    await migrateDatabase(database);
    expect(await createCategoryRepository(database).list()).toHaveLength(6);
  });

  it('creates a garment with a trimmed name', async () => {
    const { service, draft } = await setup();
    const created = await service.create(draft);
    expect(await service.list()).toEqual([{ ...created, name: 'Gorra clásica' }]);
  });

  it('rejects a draft without name', async () => {
    const { service, draft, imageStorage } = await setup();
    await expect(service.create({ ...draft, name: ' ' })).rejects.toThrow('Escribe un nombre.');
    expect(imageStorage.save).not.toHaveBeenCalled();
  });

  it('keeps the photo when it does not change', async () => {
    const { service, draft, imageStorage } = await setup();
    const created = await service.create(draft);
    await service.update(created.id, { ...draft, name: 'Gorra', photoUri: service.photoUri(created) });
    expect((await service.findById(created.id))?.originalPhoto).toBe(created.originalPhoto);
    expect(imageStorage.remove).not.toHaveBeenCalled();
  });

  it('removes the old photo after replacing it', async () => {
    const { service, draft, imageStorage } = await setup();
    const created = await service.create(draft);
    await service.update(created.id, { ...draft, photoUri: 'file:///cache/other.jpg' });
    expect(imageStorage.remove).toHaveBeenCalledWith(created.originalPhoto);
  });

  it('toggles favorite', async () => {
    const { service, draft } = await setup();
    const created = await service.create(draft);
    await service.toggleFavorite(created.id);
    expect((await service.findById(created.id))?.isFavorite).toBe(true);
  });

  it('hides a garment after a soft delete but keeps the row', async () => {
    const { service, draft, database } = await setup();
    const created = await service.create(draft);
    await service.remove(created.id);
    expect(await service.list()).toEqual([]);
    expect(await database.getFirstAsync('SELECT enabled FROM garments WHERE id = ?', [created.id])).toEqual({
      enabled: 0,
    });
  });
});
