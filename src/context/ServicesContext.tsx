import { randomUUID } from 'expo-crypto';
import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { createBackupRepository } from '../repositories/backupRepository';
import { createCalendarRepository } from '../repositories/calendarRepository';
import { createCategoryRepository } from '../repositories/categoryRepository';
import { createGarmentRepository } from '../repositories/garmentRepository';
import { createOutfitRepository } from '../repositories/outfitRepository';
import { createBackupService, type BackupService } from '../services/backupService';
import { createCalendarService, type CalendarService } from '../services/calendarService';
import { createGarmentService, type GarmentService } from '../services/garmentService';
import { imageStorageService } from '../services/imageStorageService';
import { createOutfitService, type OutfitService } from '../services/outfitService';
import { toDateKey } from '../utils/dates';

interface Services {
  backupService: BackupService;
  calendarService: CalendarService;
  garmentService: GarmentService;
  outfitService: OutfitService;
  listCategories: ReturnType<typeof createCategoryRepository>['list'];
}

const ServicesContext = createContext<Services | null>(null);

export function ServicesProvider({ children }: { children: ReactNode }) {
  const database = useSQLiteContext();
  const services = useMemo<Services>(() => {
    const garmentRepository = createGarmentRepository(database);
    const outfitRepository = createOutfitRepository(database, randomUUID);
    const shared = {
      generateId: randomUUID,
      now: () => new Date().toISOString(),
      today: () => toDateKey(new Date()),
    };
    return {
      garmentService: createGarmentService({ ...shared, repository: garmentRepository, imageStorage: imageStorageService }),
      outfitService: createOutfitService({
        ...shared,
        repository: outfitRepository,
        garmentRepository,
      }),
      backupService: createBackupService({
        repository: createBackupRepository(database),
        imageStorage: imageStorageService,
      }),
      calendarService: createCalendarService({
        ...shared,
        repository: createCalendarRepository(database, randomUUID),
        outfitRepository,
      }),
      listCategories: createCategoryRepository(database).list,
    };
  }, [database]);

  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices requires ServicesProvider');
  return services;
}
