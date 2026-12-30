import type { Database } from '../database/Database';
import type { Category } from '../types/Category';

export function createCategoryRepository(database: Database) {
  return {
    list(): Promise<Category[]> {
      return database.getAllAsync<Category>(
        'SELECT id, name, sort_order AS sortOrder FROM categories WHERE enabled = 1 ORDER BY sort_order',
        [],
      );
    },
  };
}

export type CategoryRepository = ReturnType<typeof createCategoryRepository>;
