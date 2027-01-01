import { dayNumber, daysBetween, quarterEnds } from "./dates";
import type { Goal, IsoDate } from "./types";

export type Status = "conseguido" | "por-delante" | "en-camino" | "por-detras" | "sin-apuntes" | "sin-empezar";

/** Margen, en fracción del recorrido, para decir «en camino» en vez de «por delante» o «por detrás». */
const TOLERANCE = 0.05;

interface PlanPoint {
  date: IsoDate;
  value: number;
}

/** El plan de un objetivo con cifra: de la partida a la meta pasando por sus hitos, en orden. */
export function planPoints(goal: Goal): PlanPoint[] {
  if (!goal.metric) return [];
  const points: PlanPoint[] = [{ date: goal.startDate, value: goal.metric.startValue }];
  for (const m of [...goal.milestones].sort((a, b) => a.dueDate.localeCompare(b.dueDate))) {
    if (m.dueDate < goal.deadline) points.push({ date: m.dueDate, value: m.targetValue });
  }
  points.push({ date: goal.deadline, value: goal.metric.targetValue });
  return points;
}

/**
 * Si la cifra se cuenta de uno en uno (clientes, correos): partida, meta e hitos sin decimales. Entonces lo
 * que pide el plan se redondea, porque «988,9 seguidores» no existe.
 */
export function countsWhole(goal: Goal): boolean {
  if (!goal.metric) return false;
  return [goal.metric.startValue, goal.metric.targetValue, ...goal.milestones.map((m) => m.targetValue)].every(Number.isInteger);
}

/** Por dónde debería ir la cifra un día concreto según el plan (en línea recta entre hito e hito). */
export function expectedValue(goal: Goal, date: IsoDate): number | null {
  const points = planPoints(goal);
  if (points.length === 0) return null;
  if (date <= points[0].date) return points[0].value;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    if (date <= b.date) {
      const share = daysBetween(a.date, date) / daysBetween(a.date, b.date);
      return a.value + (b.value - a.value) * share;
    }
  }
  return points[points.length - 1].value;
}

/** La cifra del último apunte hasta ese día (o la partida si aún no hay ninguno). */
export function valueOn(goal: Goal, date: IsoDate): number | null {
  if (!goal.metric) return null;
  const last = goal.checkIns.filter((c) => c.date <= date).at(-1);
  return last ? last.value : goal.metric.startValue;
}

export function currentValue(goal: Goal): number | null {
  if (!goal.metric) return null;
  return goal.checkIns.at(-1)?.value ?? goal.metric.startValue;
}

/** Cuánto del recorrido va hecho, de 0 a 1. Con cifra, por la cifra; sin ella, por las tareas hechas. */
export function progress(goal: Goal): number {
  if (goal.metric) {
    const { startValue, targetValue } = goal.metric;
    return clamp((currentValue(goal)! - startValue) / (targetValue - startValue));
  }
  if (goal.tasks.length === 0) return 0;
  return goal.tasks.filter((t) => t.done).length / goal.tasks.length;
}

/**
 * Cuánto debería ir hecho un día. Con cifra, lo marca el plan. Sin cifra, las tareas con fecha que ya
 * deberían estar hechas; si ninguna tarea tiene fecha, no hay plan con el que comparar (null).
 */
export function expectedProgress(goal: Goal, date: IsoDate): number | null {
  if (goal.metric) {
    const { startValue, targetValue } = goal.metric;
    return clamp((expectedValue(goal, date)! - startValue) / (targetValue - startValue));
  }
  const dated = goal.tasks.filter((t) => t.dueDate);
  if (dated.length === 0) return null;
  return dated.filter((t) => t.dueDate! <= date).length / goal.tasks.length;
}

export function status(goal: Goal, date: IsoDate): Status {
  const done = progress(goal);
  if (done >= 1) return "conseguido";
  if (date < goal.startDate) return "sin-empezar";
  if (goal.metric && goal.checkIns.length === 0) return "sin-apuntes";
  const expected = expectedProgress(goal, date);
  if (expected === null) return "en-camino";
  const gap = done - expected;
  if (gap >= TOLERANCE) return "por-delante";
  if (gap >= -TOLERANCE) return "en-camino";
  return "por-detras";
}

/** El siguiente hito desde ese día; el último es siempre la meta en el plazo. */
export function nextMilestone(goal: Goal, date: IsoDate): PlanPoint | null {
  return planPoints(goal).find((p) => p.date >= date && p.date !== goal.startDate) ?? null;
}

/**
 * A dónde llegaría la cifra en el plazo si sigue al ritmo que lleva desde el inicio. Hace falta al menos un
 * apunte y una semana recorrida: antes, el ritmo es ruido.
 */
export function projectedValue(goal: Goal, date: IsoDate): number | null {
  if (!goal.metric || goal.checkIns.length === 0) return null;
  const elapsed = daysBetween(goal.startDate, goal.checkIns.at(-1)!.date);
  if (elapsed < 7 || date >= goal.deadline) return null;
  const perDay = (currentValue(goal)! - goal.metric.startValue) / elapsed;
  return goal.metric.startValue + perDay * daysBetween(goal.startDate, goal.deadline);
}

/** Los objetivos que tocan ese año: empiezan antes de que acabe y terminan después de que empiece. */
export function goalsOfYear(goals: Goal[], year: number): Goal[] {
  return goals.filter((g) => g.startDate <= `${year}-12-31` && g.deadline >= `${year}-01-01`);
}

/** Qué parte del año ha pasado ese día, de 0 a 1. */
export function yearProgress(date: IsoDate): number {
  const year = Number(date.slice(0, 4));
  return daysBetween(`${year}-01-01`, date) / (dayNumber(`${year + 1}-01-01`) - dayNumber(`${year}-01-01`));
}

export interface QuarterCell {
  end: IsoDate;
  planned: number | null;
  /** Null si el trimestre aún no ha terminado (o el objetivo no ha empezado). */
  actual: number | null;
}

/** Plan y realidad de un objetivo al cierre de cada trimestre de un año, para la revisión trimestral. */
export function quarterReview(goal: Goal, year: number, today: IsoDate): QuarterCell[] {
  return quarterEnds(year).map((end) => {
    const inRange = end >= goal.startDate && end <= goal.deadline;
    const closed = end <= today;
    if (goal.metric) {
      return {
        end,
        planned: inRange ? expectedValue(goal, end) : null,
        actual: inRange && closed ? valueOn(goal, end) : null,
      };
    }
    return { end, planned: null, actual: null };
  });
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}
