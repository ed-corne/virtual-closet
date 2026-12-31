import type { Database } from '../database/Database';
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

  async function inTransaction(task: () => Promise<void>): Promise<void> {
    await database.execAsync('BEGIN');
    try {
      await task();
      await database.execAsync('COMMIT');
    } catch (error) {
      await database.execAsync('ROLLBACK');
      throw error;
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

    async findById(id: string): Promise<Outfit | null> {
      const row = await database.getFirstAsync<OutfitRow>('SELECT * FROM outfits WHERE id = ? AND enabled = 1', [id]);
      return row ? toOutfit(row) : null;
    },

    insert(outfit: OutfitRecord): Promise<void> {
      return inTransaction(async () => {
        await database.runAsync(
          'INSERT INTO outfits (id, created_at, updated_at, name, occasion) VALUES (?, ?, ?, ?, ?)',
          [outfit.id, outfit.createdAt, outfit.updatedAt, outfit.name, outfit.occasion],
        );
        await insertGarments(outfit);
      });
    },

    update(outfit: OutfitRecord): Promise<void> {
      return inTransaction(async () => {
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

    async softDelete(id: string, updatedAt: string): Promise<void> {
      await database.runAsync('UPDATE outfits SET enabled = 0, updated_at = ? WHERE id = ?', [updatedAt, id]);
    },
  };
}

export type OutfitRepository = ReturnType<typeof createOutfitRepository>;
