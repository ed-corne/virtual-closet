/**
 * @jest-environment node
 */
import { strToU8, zipSync } from 'fflate';

import { CATEGORY_IDS } from '../constants/categories';
import { migrateDatabase } from '../database/migrations';
import { createTestDatabase } from '../database/testDatabase';
import { createBackupRepository } from '../repositories/backupRepository';
import { createCalendarRepository } from '../repositories/calendarRepository';
import { createGarmentRepository } from '../repositories/garmentRepository';
import { createOutfitRepository } from '../repositories/outfitRepository';
import { buildGarment, TIMESTAMP } from '../test/buildGarment';
import { createBackupService } from './backupService';

jest.mock('expo-file-system', () => ({}));

/* One phone: its own database and its own photo folder */
async function setupDevice() {
  const database = createTestDatabase();
  await migrateDatabase(database);

  let nextId = 0;
  const generateId = () => `id-${(nextId += 1)}`;
  const photos = new Map<string, Uint8Array>();
  const imageStorage = {
    save: async () => '',
    resolve: (path: string) => path,
    exists: (path: string) => photos.has(path),
    read: async (path: string) => photos.get(path)!,
    write: async (path: string, bytes: Uint8Array) => void photos.set(path, bytes),
    remove: (path: string) => void photos.delete(path),
  };
  const repository = createBackupRepository(database);
  const service = createBackupService({ repository, imageStorage });

  async function addGarment(id: string) {
    const garment = buildGarment(id, CATEGORY_IDS.top);
    await createGarmentRepository(database).insert(garment);
    photos.set(garment.originalPhoto, strToU8(id));
  }

  return { database, generateId, photos, repository, service, addGarment };
}

async function setupSource() {
  const source = await setupDevice();
  await source.addGarment('shirt');
  await source.addGarment('jeans');
  await createGarmentRepository(source.database).softDelete('jeans', TIMESTAMP);
  await createOutfitRepository(source.database, source.generateId).insert({
    id: 'outfit',
    name: 'Lunes',
    occasion: 'work',
    garmentIds: ['shirt', 'jeans'],
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
  });
  await createCalendarRepository(source.database, source.generateId).assign(
    { date: '2026-12-30', outfitId: 'outfit' },
    TIMESTAMP,
  );
  return source;
}

describe('backupService', () => {
  it('restores every row and photo on a clean install', async () => {
    const source = await setupSource();
    const target = await setupDevice();
    await target.service.restore(await source.service.createArchive());
    expect(await target.repository.dump()).toEqual(await source.repository.dump());
    expect(target.photos).toEqual(source.photos);
  });

  it('replaces the current data and removes its photos', async () => {
    const source = await setupSource();
    const target = await setupDevice();
    await target.addGarment('old');
    await target.service.restore(await source.service.createArchive());
    expect((await target.repository.dump()).garments.map((row) => row.id)).toEqual(['shirt', 'jeans']);
    expect([...target.photos.keys()]).toEqual(['garments/shirt.jpg', 'garments/jeans.jpg']);
  });

  it('rejects a file that is not a backup', async () => {
    const { service } = await setupDevice();
    await expect(service.restore(strToU8('hello'))).rejects.toThrow('no es un respaldo');
  });

  it('keeps the current data when the backup is broken', async () => {
    const { service, repository, addGarment, photos } = await setupDevice();
    await addGarment('old');
    const before = await repository.dump();
    const broken = {
      app: 'virtual-closet',
      schemaVersion: 1,
      tables: { garments: [{ id: 'x', 'name) VALUES (1); --': 'x' }] },
    };
    await expect(service.restore(zipSync({ 'data.json': strToU8(JSON.stringify(broken)) }))).rejects.toThrow();
    expect(await repository.dump()).toEqual(before);
    expect([...photos.keys()]).toEqual(['garments/old.jpg']);
  });
});
