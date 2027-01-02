import type { Database } from './Database';

/* Runs the task atomically, undoing every statement if one of them fails */
export async function inTransaction(database: Database, task: () => Promise<void>): Promise<void> {
  await database.execAsync('BEGIN');
  try {
    await task();
    await database.execAsync('COMMIT');
  } catch (error) {
    await database.execAsync('ROLLBACK');
    throw error;
  }
}
