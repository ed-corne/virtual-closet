import type { Database, SqlValue } from '../database/Database';
import { inTransaction } from '../database/inTransaction';

/* Parents come before children so references are valid while restoring */
export const BACKUP_TABLES = ['categories', 'garments', 'outfits', 'outfit_garments', 'calendar'] as const;

export type TableName = (typeof BACKUP_TABLES)[number];
export type TableRow = Record<string, SqlValue>;
export type TableData = Record<TableName, TableRow[]>;

export function createBackupRepository(database: Database) {
  async function columnsOf(table: TableName): Promise<Set<string>> {
    const columns = await database.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`, []);
    return new Set(columns.map((column) => column.name));
  }

  async function insertRows(table: TableName, rows: TableRow[]): Promise<void> {
    const validColumns = await columnsOf(table);
    for (const row of rows) {
      const columns = Object.keys(row);
      /* Column names come from the imported file, so only known ones reach the SQL */
      if (!columns.every((column) => validColumns.has(column))) throw new Error(`Unknown column in ${table}`);
      await database.runAsync(
        `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
        Object.values(row),
      );
    }
  }

  return {
    /* Deleted rows are included so history and saved outfits survive the restore */
    async dump(): Promise<TableData> {
      const data = {} as TableData;
      for (const table of BACKUP_TABLES) {
        data[table] = await database.getAllAsync<TableRow>(`SELECT * FROM ${table}`, []);
      }
      return data;
    },

    replaceAll(data: TableData): Promise<void> {
      return inTransaction(database, async () => {
        for (const table of [...BACKUP_TABLES].reverse()) await database.runAsync(`DELETE FROM ${table}`, []);
        for (const table of BACKUP_TABLES) await insertRows(table, data[table]);
      });
    },
  };
}

export type BackupRepository = ReturnType<typeof createBackupRepository>;
