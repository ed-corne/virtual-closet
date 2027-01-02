import type { Database } from '../database/Database';
import { inTransaction } from '../database/inTransaction';
import type { CalendarEntry } from '../types/Calendar';

export function createCalendarRepository(database: Database, generateId: () => string) {
  async function disable(date: string, updatedAt: string): Promise<void> {
    await database.runAsync('UPDATE calendar SET enabled = 0, updated_at = ? WHERE date = ? AND enabled = 1', [
      updatedAt,
      date,
    ]);
  }

  return {
    list(): Promise<CalendarEntry[]> {
      return database.getAllAsync<CalendarEntry>(
        'SELECT date, outfit_id AS outfitId FROM calendar WHERE enabled = 1 ORDER BY date',
        [],
      );
    },

    assign({ date, outfitId }: CalendarEntry, timestamp: string): Promise<void> {
      return inTransaction(database, async () => {
        await disable(date, timestamp);
        await database.runAsync(
          'INSERT INTO calendar (id, created_at, updated_at, date, outfit_id) VALUES (?, ?, ?, ?, ?)',
          [generateId(), timestamp, timestamp, date, outfitId],
        );
      });
    },

    clear: disable,
  };
}

export type CalendarRepository = ReturnType<typeof createCalendarRepository>;
