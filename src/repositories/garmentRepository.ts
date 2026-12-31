import type { Database, SqlValue } from '../database/Database';
import type { Garment, PhotoVersion, Season } from '../types/Garment';

export interface GarmentRow {
  id: string;
  name: string;
  category_id: string;
  color_hex: string;
  color_name: string;
  season: Season;
  is_favorite: number;
  original_photo: string;
  cutout_photo: string | null;
  enhanced_photo: string | null;
  active_version: PhotoVersion;
  created_at: string;
  updated_at: string;
}

export function toGarment(row: GarmentRow): Garment {
  return {
    id: row.id,
    name: row.name,
    categoryId: row.category_id,
    color: { hex: row.color_hex, name: row.color_name },
    season: row.season,
    isFavorite: row.is_favorite === 1,
    originalPhoto: row.original_photo,
    cutoutPhoto: row.cutout_photo,
    enhancedPhoto: row.enhanced_photo,
    activeVersion: row.active_version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/* Column values in the same order as the column list */
const COLUMNS = [
  'name',
  'category_id',
  'color_hex',
  'color_name',
  'season',
  'is_favorite',
  'original_photo',
  'cutout_photo',
  'enhanced_photo',
  'active_version',
  'created_at',
  'updated_at',
];

function toValues(garment: Garment): SqlValue[] {
  return [
    garment.name,
    garment.categoryId,
    garment.color.hex,
    garment.color.name,
    garment.season,
    garment.isFavorite ? 1 : 0,
    garment.originalPhoto,
    garment.cutoutPhoto,
    garment.enhancedPhoto,
    garment.activeVersion,
    garment.createdAt,
    garment.updatedAt,
  ];
}

export function createGarmentRepository(database: Database) {
  return {
    async list(): Promise<Garment[]> {
      const rows = await database.getAllAsync<GarmentRow>(
        'SELECT * FROM garments WHERE enabled = 1 ORDER BY created_at DESC',
        [],
      );
      return rows.map(toGarment);
    },

    async findById(id: string): Promise<Garment | null> {
      const row = await database.getFirstAsync<GarmentRow>('SELECT * FROM garments WHERE id = ? AND enabled = 1', [id]);
      return row ? toGarment(row) : null;
    },

    async insert(garment: Garment): Promise<void> {
      const placeholders = COLUMNS.map(() => '?').join(', ');
      await database.runAsync(`INSERT INTO garments (id, ${COLUMNS.join(', ')}) VALUES (?, ${placeholders})`, [
        garment.id,
        ...toValues(garment),
      ]);
    },

    async update(garment: Garment): Promise<void> {
      const assignments = COLUMNS.map((column) => `${column} = ?`).join(', ');
      await database.runAsync(`UPDATE garments SET ${assignments} WHERE id = ?`, [...toValues(garment), garment.id]);
    },

    async softDelete(id: string, updatedAt: string): Promise<void> {
      await database.runAsync('UPDATE garments SET enabled = 0, updated_at = ? WHERE id = ?', [updatedAt, id]);
    },
  };
}

export type GarmentRepository = ReturnType<typeof createGarmentRepository>;
