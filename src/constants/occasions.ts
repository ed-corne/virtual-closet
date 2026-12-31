import type { Occasion } from '../types/Outfit';

export const OCCASION_LABELS: Record<Occasion, string> = {
  work: 'Trabajo',
  casual: 'Casual',
  night: 'Noche',
};

export const OCCASION_OPTIONS = Object.entries(OCCASION_LABELS).map(([value, label]) => ({ value, label }));
