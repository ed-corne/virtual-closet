import type { GarmentRepository } from '../repositories/garmentRepository';
import type { OutfitRepository } from '../repositories/outfitRepository';
import type { Garment } from '../types/Garment';
import type { Outfit, OutfitDraft, OutfitRecord } from '../types/Outfit';
import { ValidationError } from './garmentService';

interface OutfitServiceDependencies {
  repository: OutfitRepository;
  garmentRepository: GarmentRepository;
  generateId: () => string;
  now: () => string;
  today: () => string;
}

function validate({ name, occasion, garmentIds }: OutfitDraft) {
  const trimmedName = name.trim();

  if (garmentIds.length === 0) throw new ValidationError('Elige al menos una prenda.');
  if (!trimmedName) throw new ValidationError('Escribe un nombre.');
  if (!occasion) throw new ValidationError('Elige una ocasión.');

  return { name: trimmedName, occasion, garmentIds };
}

export function createOutfitService({ repository, garmentRepository, generateId, now, today }: OutfitServiceDependencies) {
  return {
    list: () => repository.list(),
    findById: (id: string) => repository.findById(id),

    async create(draft: OutfitDraft): Promise<string> {
      const timestamp = now();
      const outfit: OutfitRecord = { ...validate(draft), id: generateId(), createdAt: timestamp, updatedAt: timestamp };
      await repository.insert(outfit);
      return outfit.id;
    },

    async update(id: string, draft: OutfitDraft): Promise<void> {
      const current = await repository.findById(id);
      if (!current) throw new ValidationError('El outfit ya no existe.');
      await repository.update({ ...validate(draft), id, createdAt: current.createdAt, updatedAt: now() });
    },

    remove: (id: string) => repository.softDelete(id, now(), today()),

    /* Outfits that use the garment and the active garments worn with it */
    async relatedTo(garmentId: string): Promise<{ outfits: Outfit[]; companions: Garment[] }> {
      const outfits = (await repository.list()).filter((outfit) =>
        outfit.garments.some((garment) => garment.id === garmentId),
      );
      const companionIds = new Set(outfits.flatMap((outfit) => outfit.garments.map((garment) => garment.id)));
      companionIds.delete(garmentId);
      const activeGarments = await garmentRepository.list();
      return { outfits, companions: activeGarments.filter((garment) => companionIds.has(garment.id)) };
    },
  };
}

export type OutfitService = ReturnType<typeof createOutfitService>;
