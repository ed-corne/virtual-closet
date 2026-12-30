import { randomUUID } from 'expo-crypto';
import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { createCategoryRepository } from '../repositories/categoryRepository';
import { createGarmentRepository } from '../repositories/garmentRepository';
import { createGarmentService, type GarmentService } from '../services/garmentService';
import { imageStorageService } from '../services/imageStorageService';

interface Services {
  garmentService: GarmentService;
  listCategories: ReturnType<typeof createCategoryRepository>['list'];
}

const ServicesContext = createContext<Services | null>(null);

export function ServicesProvider({ children }: { children: ReactNode }) {
  const database = useSQLiteContext();
  const services = useMemo<Services>(
    () => ({
      garmentService: createGarmentService({
        repository: createGarmentRepository(database),
        imageStorage: imageStorageService,
        generateId: randomUUID,
        now: () => new Date().toISOString(),
      }),
      listCategories: createCategoryRepository(database).list,
    }),
    [database],
  );

  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices requires ServicesProvider');
  return services;
}
