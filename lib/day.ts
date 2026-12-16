/** Номер календарного дня (локальная дата) — для детерминированного «факта дня». */
export function dayNumber(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}
