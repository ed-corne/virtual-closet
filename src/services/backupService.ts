import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate';

import { SCHEMA_VERSION } from '../database/migrations';
import { BACKUP_TABLES, type BackupRepository, type TableData } from '../repositories/backupRepository';
import { ValidationError } from './garmentService';
import type { ImageStorageService } from './imageStorageService';

const APP_ID = 'virtual-closet';
const DATA_FILE = 'data.json';
const PHOTO_COLUMNS = ['original_photo', 'cutout_photo', 'enhanced_photo'];
/* Anything else could write outside the photo folder */
const PHOTO_PATH = /^garments\/[\w-]+\.\w+$/;
const INVALID_FILE = 'El archivo no es un respaldo válido de Clóset.';

interface BackupContent {
  app: string;
  schemaVersion: number;
  tables: TableData;
}

interface BackupServiceDependencies {
  repository: BackupRepository;
  imageStorage: ImageStorageService;
}

function photoPathsOf(tables: TableData): string[] {
  const paths = tables.garments.flatMap((row) => PHOTO_COLUMNS.map((column) => row[column]));
  return [...new Set(paths.filter((path): path is string => typeof path === 'string'))];
}

/* Reads the whole archive and checks it before any current data is touched */
function readArchive(archive: Uint8Array) {
  let files: Record<string, Uint8Array>;
  let content: BackupContent;
  try {
    files = unzipSync(archive);
    content = JSON.parse(strFromU8(files[DATA_FILE]));
  } catch {
    throw new ValidationError(INVALID_FILE);
  }

  if (content?.app !== APP_ID || !content.tables) throw new ValidationError(INVALID_FILE);
  if (content.schemaVersion > SCHEMA_VERSION) {
    throw new ValidationError('El respaldo es de una versión más nueva de la app. Actualízala primero.');
  }

  /* Older backups may not have the newest tables */
  const tables = Object.fromEntries(BACKUP_TABLES.map((table) => [table, content.tables[table] ?? []])) as TableData;
  if (!Object.values(tables).every(Array.isArray)) throw new ValidationError(INVALID_FILE);

  const photos = photoPathsOf(tables).map((path) => {
    if (!PHOTO_PATH.test(path) || !files[path]) throw new ValidationError(INVALID_FILE);
    return { path, bytes: files[path] };
  });
  return { tables, photos };
}

export function createBackupService({ repository, imageStorage }: BackupServiceDependencies) {
  return {
    async createArchive(): Promise<Uint8Array> {
      const tables = await repository.dump();
      const content: BackupContent = { app: APP_ID, schemaVersion: SCHEMA_VERSION, tables };
      const files: Zippable = { [DATA_FILE]: strToU8(JSON.stringify(content)) };
      for (const path of photoPathsOf(tables)) {
        /* Photos are already compressed. A deleted garment may have lost its file */
        if (imageStorage.exists(path)) files[path] = [await imageStorage.read(path), { level: 0 }];
        else if (tables.garments.some((row) => row.enabled === 1 && row.original_photo === path)) {
          throw new ValidationError('Falta la foto de una prenda, no se pudo crear el respaldo.');
        } else files[path] = new Uint8Array();
      }
      return zipSync(files);
    },

    /* Replaces everything. If the database fails, the current data stays as it was */
    async restore(archive: Uint8Array): Promise<void> {
      const { tables, photos } = readArchive(archive);
      const previousPhotos = photoPathsOf(await repository.dump());
      const newPhotos = photos.filter(({ path }) => !imageStorage.exists(path));

      try {
        for (const { path, bytes } of newPhotos) await imageStorage.write(path, bytes);
        await repository.replaceAll(tables);
      } catch (error) {
        newPhotos.forEach(({ path }) => imageStorage.remove(path));
        throw error;
      }

      const restored = new Set(photos.map(({ path }) => path));
      previousPhotos.filter((path) => !restored.has(path)).forEach(imageStorage.remove);
    },
  };
}

export type BackupService = ReturnType<typeof createBackupService>;
