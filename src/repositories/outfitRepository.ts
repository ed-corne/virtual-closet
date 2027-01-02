import type { Database } from '../database/Database';
import { inTransaction } from '../database/inTransaction';
import type { Occasion, Outfit, OutfitRecord } from '../types/Outfit';
import { toGarment, type GarmentRow } from './garmentRepository';

interface OutfitRow {
  id: string;
  name: string;
  occasion: Occasion;
  created_at: string;
  updated_at: string;
}

export function createOutfitRepository(database: Database, generateId: () => string) {
  /* Deleted garments are included on purpose so saved outfits stay complete */
  async function toOutfit(row: OutfitRow): Promise<Outfit> {
    const garments = await database.getAllAsync<GarmentRow>(
      `SELECT garments.* FROM outfit_garments
       JOIN garments ON garments.id = outfit_garments.garment_id
       WHERE outfit_garments.outfit_id = ? AND outfit_garments.enabled = 1
       ORDER BY outfit_garments.layer`,
      [row.id],
    );
    return {
      id: row.id,
      name: row.name,
      occasion: row.occasion,
      garments: garments.map(toGarment),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async function insertGarments({ id, garmentIds, updatedAt }: OutfitRecord): Promise<void> {
    for (const [layer, garmentId] of garmentIds.entries()) {
      await database.runAsync(
        `INSERT INTO outfit_garments (id, created_at, updated_at, outfit_id, garment_id, layer)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [generateId(), updatedAt, updatedAt, id, garmentId, layer],
      );
    }
  }

  return {
    async list(): Promise<Outfit[]> {
      const rows = await database.getAllAsync<OutfitRow>(
        'SELECT * FROM outfits WHERE enabled = 1 ORDER BY created_at DESC',
        [],
      );
      return Promise.all(rows.map(toOutfit));
    },

    async findById(id: string, { includeDeleted = false } = {}): Promise<Outfit | null> {
      const row = await database.getFirstAsync<OutfitRow>(
        'SELECT * FROM outfits WHERE id = ? AND (enabled = 1 OR ? = 1)',
        [id, includeDeleted ? 1 : 0],
      );
      return row ? toOutfit(row) : null;
    },

    insert(outfit: OutfitRecord): Promise<void> {
      return inTransaction(database, async () => {
        await database.runAsync(
          'INSERT INTO outfits (id, created_at, updated_at, name, occasion) VALUES (?, ?, ?, ?, ?)',
          [outfit.id, outfit.createdAt, outfit.updatedAt, outfit.name, outfit.occasion],
        );
        await insertGarments(outfit);
      });
    },

    update(outfit: OutfitRecord): Promise<void> {
      return inTransaction(database, async () => {
        await database.runAsync('UPDATE outfits SET name = ?, occasion = ?, updated_at = ? WHERE id = ?', [
          outfit.name,
          outfit.occasion,
          outfit.updatedAt,
          outfit.id,
        ]);
        await database.runAsync(
          'UPDATE outfit_garments SET enabled = 0, updated_at = ? WHERE outfit_id = ? AND enabled = 1',
          [outfit.updatedAt, outfit.id],
        );
        await insertGarments(outfit);
      });
    },

    /* Days from the given date onwards are freed, earlier ones remain as history */
    softDelete(id: string, updatedAt: string, fromDate: string): Promise<void> {
      return inTransaction(database, async () => {
        await database.runAsync('UPDATE outfits SET enabled = 0, updated_at = ? WHERE id = ?', [updatedAt, id]);
        await database.runAsync(
          'UPDATE calendar SET enabled = 0, updated_at = ? WHERE outfit_id = ? AND date >= ? AND enabled = 1',
          [updatedAt, id, fromDate],
        );
      });
    },
  };
}

export type OutfitRepository = ReturnType<typeof createOutfitRepository>;
