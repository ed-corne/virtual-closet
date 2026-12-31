import type { Database, SqlValue } from './Database';

/* Runs the real SQL on an in memory database, only for tests */
export function createTestDatabase(): Database {
  const { DatabaseSync } = jest.requireActual('node:sqlite');
  const sqlite = new DatabaseSync(':memory:');
  return {
    execAsync: async (source) => sqlite.exec(source),
    runAsync: async (source, params: SqlValue[]) => sqlite.prepare(source).run(...params),
    getAllAsync: async (source, params) => sqlite.prepare(source).all(...params),
    getFirstAsync: async (source, params) => sqlite.prepare(source).get(...params) ?? null,
  };
}
