const WEEKDAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

export const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

/* YYYY-MM-DD in local time, because toISOString would shift the day by time zone */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatDayTitle(dateKey: string, todayKey: string): string {
  const date = fromDateKey(dateKey);
  const label = `${WEEKDAY_NAMES[date.getDay()]} ${date.getDate()}`;
  return dateKey === todayKey ? `Hoy, ${label}` : label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatLongDate(dateKey: string): string {
  const date = fromDateKey(dateKey);
  return `${date.getDate()} de ${MONTH_NAMES[date.getMonth()].toLowerCase()} de ${date.getFullYear()}`;
}
