import type { GarmentRepository } from '../repositories/garmentRepository';
import type { Garment, GarmentDraft } from '../types/Garment';
import type { ImageStorageService } from './imageStorageService';

export class ValidationError extends Error {}

interface GarmentServiceDependencies {
  repository: GarmentRepository;
  imageStorage: Pick<ImageStorageService, 'save' | 'resolve' | 'remove'>;
  generateId: () => string;
  now: () => string;
}

/* Returns the draft with every required field present, or explains what is missing */
function validate(draft: GarmentDraft) {
  const name = draft.name.trim();
  const { photoUri, categoryId, color } = draft;

  if (!photoUri) throw new ValidationError('Agrega una foto de la prenda.');
  if (!name) throw new ValidationError('Escribe un nombre.');
  if (!categoryId) throw new ValidationError('Elige una categoría.');
  if (!color) throw new ValidationError('Elige un color.');

  return { name, photoUri, categoryId, color, season: draft.season };
}

export function createGarmentService({ repository, imageStorage, generateId, now }: GarmentServiceDependencies) {
  async function getExisting(id: string): Promise<Garment> {
    const garment = await repository.findById(id);
    if (!garment) throw new ValidationError('La prenda ya no existe.');
    return garment;
  }

  return {
    list: () => repository.list(),
    findById: (id: string) => repository.findById(id),
    photoUri: (garment: Garment) => imageStorage.resolve(garment.originalPhoto),

    async create(draft: GarmentDraft): Promise<Garment> {
      const { photoUri, ...fields } = validate(draft);
      const id = generateId();
      const timestamp = now();
      const originalPhoto = await imageStorage.save(photoUri, generateId());
      const garment: Garment = {
        ...fields,
        id,
        originalPhoto,
        cutoutPhoto: null,
        enhancedPhoto: null,
        activeVersion: 'original',
        isFavorite: false,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      try {
        await repository.insert(garment);
      } catch (error) {
        imageStorage.remove(originalPhoto);
        throw error;
      }
      return garment;
    },

    /* A new photo is stored under a new name and the old one is removed only after saving */
    async update(id: string, draft: GarmentDraft): Promise<Garment> {
      const current = await getExisting(id);
      const { photoUri, ...fields } = validate(draft);
      const isNewPhoto = photoUri !== imageStorage.resolve(current.originalPhoto);
      const originalPhoto = isNewPhoto ? await imageStorage.save(photoUri, generateId()) : current.originalPhoto;
      const garment: Garment = { ...current, ...fields, originalPhoto, updatedAt: now() };

      try {
        await repository.update(garment);
      } catch (error) {
        if (isNewPhoto) imageStorage.remove(originalPhoto);
        throw error;
      }
      if (isNewPhoto) imageStorage.remove(current.originalPhoto);
      return garment;
    },

    async toggleFavorite(id: string): Promise<Garment> {
      const current = await getExisting(id);
      const garment: Garment = { ...current, isFavorite: !current.isFavorite, updatedAt: now() };
      await repository.update(garment);
      return garment;
    },

    /* Soft delete keeps the photo because saved outfits may still show the garment */
    remove: (id: string) => repository.softDelete(id, now()),
  };
}

export type GarmentService = ReturnType<typeof createGarmentService>;
