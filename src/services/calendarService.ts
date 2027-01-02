import type { CalendarRepository } from '../repositories/calendarRepository';
import type { OutfitRepository } from '../repositories/outfitRepository';
import type { CalendarDay, GarmentUsage } from '../types/Calendar';
import { ValidationError } from './garmentService';

interface CalendarServiceDependencies {
  repository: CalendarRepository;
  outfitRepository: OutfitRepository;
  now: () => string;
  today: () => string;
}

export function createCalendarService({ repository, outfitRepository, now, today }: CalendarServiceDependencies) {
  /* Past days keep showing outfits that were deleted afterwards */
  async function list(): Promise<CalendarDay[]> {
    const entries = await repository.list();
    const days = await Promise.all(
      entries.map(async ({ date, outfitId }) => {
        const outfit = await outfitRepository.findById(outfitId, { includeDeleted: true });
        return outfit ? { date, outfit } : null;
      }),
    );
    return days.filter((day) => day !== null);
  }

  return {
    list,

    async assign(date: string, outfitId: string): Promise<void> {
      if (!(await outfitRepository.findById(outfitId))) throw new ValidationError('El outfit ya no existe.');
      await repository.assign({ date, outfitId }, now());
    },

    clear: (date: string) => repository.clear(date, now()),

    /* Only days before today count as worn */
    async usageOf(garmentId: string): Promise<GarmentUsage> {
      const currentDate = today();
      const wornDates = (await list())
        .filter((day) => day.date < currentDate && day.outfit.garments.some((garment) => garment.id === garmentId))
        .map((day) => day.date);
      return { timesWorn: wornDates.length, lastWorn: wornDates.at(-1) ?? null };
    },
  };
}

export type CalendarService = ReturnType<typeof createCalendarService>;
