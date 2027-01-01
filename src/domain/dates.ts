import type { IsoDate } from "./types";

const DAY_MS = 86_400_000;

/** Días desde el 1-1-1970 de una fecha "YYYY-MM-DD", contando días de calendario (sin horas ni zonas). */
export function dayNumber(date: IsoDate): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}

export function fromDayNumber(day: number): IsoDate {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  return dayNumber(to) - dayNumber(from);
}

/** El día de hoy en la hora de quien mira la app (no en UTC: a las 00:30 de aquí ya es mañana). */
export function todayIso(now: Date = new Date()): IsoDate {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Los cuatro cierres de trimestre de un año. */
export function quarterEnds(year: number): IsoDate[] {
  return [`${year}-03-31`, `${year}-06-30`, `${year}-09-30`, `${year}-12-31`];
}

const SHORT = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "UTC" });
const LONG = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "31 mar" */
export function formatShortDate(date: IsoDate): string {
  return SHORT.format(new Date(dayNumber(date) * DAY_MS)).replace(".", "").replace("sept", "sep");
}

/** "31 de marzo de 2027" */
export function formatLongDate(date: IsoDate): string {
  return LONG.format(new Date(dayNumber(date) * DAY_MS));
}
