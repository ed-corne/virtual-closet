import type { Database } from './Database';

export const DATABASE_NAME = 'closet.db';

const BASE_COLUMNS = `
  id TEXT PRIMARY KEY NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1
`;

/* Fixed ids keep the categories identical across installs and future syncs */
const CATEGORY_SEED = ['Cabeza', 'Arriba', 'Abajo', 'Capas', 'Calzado', 'Accesorios']
  .map((name, index) => {
    const id = `00000000-0000-4000-8000-00000000000${index + 1}`;
    return `('${id}', datetime('now'), datetime('now'), '${name}', ${index + 1})`;
  })
  .join(', ');

const MIGRATIONS = [
  `
  CREATE TABLE categories (
    ${BASE_COLUMNS},
    name TEXT NOT NULL,
    sort_order INTEGER NOT NULL
  );
  CREATE TABLE garments (
    ${BASE_COLUMNS},
    name TEXT NOT NULL,
    category_id TEXT NOT NULL REFERENCES categories (id),
    color_hex TEXT NOT NULL,
    color_name TEXT NOT NULL,
    season TEXT NOT NULL,
    is_favorite INTEGER NOT NULL DEFAULT 0,
    original_photo TEXT NOT NULL,
    cutout_photo TEXT,
    enhanced_photo TEXT,
    active_version TEXT NOT NULL DEFAULT 'original'
  );
  INSERT INTO categories (id, created_at, updated_at, name, sort_order) VALUES ${CATEGORY_SEED};
  `,
  `
  CREATE TABLE outfits (
    ${BASE_COLUMNS},
    name TEXT NOT NULL,
    occasion TEXT NOT NULL
  );
  CREATE TABLE outfit_garments (
    ${BASE_COLUMNS},
    outfit_id TEXT NOT NULL REFERENCES outfits (id),
    garment_id TEXT NOT NULL REFERENCES garments (id),
    layer INTEGER NOT NULL,
    pos_x REAL NOT NULL DEFAULT 0,
    pos_y REAL NOT NULL DEFAULT 0,
    scale REAL NOT NULL DEFAULT 1
  );
  `,
  `
  CREATE TABLE calendar (
    ${BASE_COLUMNS},
    date TEXT NOT NULL,
    outfit_id TEXT NOT NULL REFERENCES outfits (id)
  );
  CREATE UNIQUE INDEX calendar_active_date ON calendar (date) WHERE enabled = 1;
  `,
];

export const SCHEMA_VERSION = MIGRATIONS.length;

/* Applies the pending migrations, each one in its own transaction */
export async function migrateDatabase(database: Database): Promise<void> {
  const row = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  const currentVersion = row?.user_version ?? 0;

  for (let version = currentVersion; version < MIGRATIONS.length; version += 1) {
    await database.execAsync(`BEGIN; ${MIGRATIONS[version]} PRAGMA user_version = ${version + 1}; COMMIT;`);
  }
}
