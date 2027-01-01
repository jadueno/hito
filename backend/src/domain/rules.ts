import { AREA_COLORS, type AreaColor, type AreaColorSetting, type CheckInInput, type GoalInput, type IsoDate, type TaskInput } from "./types.js";

/** Un dato que no cumple las reglas del dominio. Su mensaje se enseña tal cual a quien lo escribió. */
export class ValidationError extends Error {}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: unknown): value is IsoDate {
  if (typeof value !== "string" || !ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function text(value: unknown, field: string, { required = true, max = 200 } = {}): string {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (required && !trimmed) throw new ValidationError(`${field} no puede estar vacío`);
  if (trimmed.length > max) throw new ValidationError(`${field} es demasiado largo (máximo ${max} caracteres)`);
  return trimmed;
}

function date(value: unknown, field: string): IsoDate {
  if (!isIsoDate(value)) throw new ValidationError(`${field} tiene que ser una fecha válida`);
  return value;
}

function number(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new ValidationError(`${field} tiene que ser un número`);
  return value;
}

/**
 * Comprueba y limpia un objetivo antes de guardarlo. Reglas: el plazo va después del inicio; si tiene
 * cifra, la meta es distinta del punto de partida (si no, no hay nada que recorrer); los hitos caen
 * dentro del plazo, sin dos en el mismo día, y solo tienen sentido si hay cifra.
 */
export function parseGoalInput(raw: unknown): GoalInput {
  const body = (raw ?? {}) as Record<string, unknown>;
  const startDate = date(body.startDate, "La fecha de inicio");
  const deadline = date(body.deadline, "El plazo");
  if (deadline <= startDate) throw new ValidationError("El plazo tiene que ir después de la fecha de inicio");

  let metric: GoalInput["metric"] = null;
  if (body.metric !== null && body.metric !== undefined) {
    const m = body.metric as Record<string, unknown>;
    metric = {
      unit: text(m.unit, "La unidad", { required: false, max: 20 }),
      startValue: number(m.startValue, "El punto de partida"),
      targetValue: number(m.targetValue, "La meta"),
    };
    if (metric.startValue === metric.targetValue) {
      throw new ValidationError("La meta tiene que ser distinta del punto de partida");
    }
  }

  const rawMilestones = Array.isArray(body.milestones) ? body.milestones : [];
  if (!metric && rawMilestones.length > 0) {
    throw new ValidationError("Los hitos necesitan una cifra que medir");
  }
  const milestones = rawMilestones.map((item, i) => {
    const m = (item ?? {}) as Record<string, unknown>;
    const dueDate = date(m.dueDate, `La fecha del hito ${i + 1}`);
    if (dueDate <= startDate || dueDate > deadline) {
      throw new ValidationError(`El hito ${i + 1} tiene que caer entre el inicio y el plazo`);
    }
    return { dueDate, targetValue: number(m.targetValue, `La cifra del hito ${i + 1}`) };
  });
  milestones.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  for (let i = 1; i < milestones.length; i++) {
    if (milestones[i].dueDate === milestones[i - 1].dueDate) {
      throw new ValidationError("No puede haber dos hitos el mismo día");
    }
  }

  return {
    title: text(body.title, "El título", { max: 120 }),
    area: text(body.area, "El área", { max: 40 }),
    description: text(body.description, "La descripción", { required: false, max: 2000 }),
    startDate,
    deadline,
    metric,
    milestones,
  };
}

export function parseCheckInInput(raw: unknown): CheckInInput {
  const body = (raw ?? {}) as Record<string, unknown>;
  return {
    date: date(body.date, "La fecha"),
    value: number(body.value, "La cifra"),
    note: text(body.note, "La nota", { required: false, max: 500 }),
  };
}

export function parseTaskInput(raw: unknown): TaskInput {
  const body = (raw ?? {}) as Record<string, unknown>;
  const dueDate = body.dueDate === null || body.dueDate === undefined || body.dueDate === "" ? null : date(body.dueDate, "La fecha");
  return { title: text(body.title, "La tarea", { max: 200 }), dueDate };
}

/** El área se escribe igual que en los objetivos (recortada) y el color tiene que ser uno de la paleta. */
export function parseAreaColor(area: unknown, raw: unknown): AreaColorSetting {
  const color = ((raw ?? {}) as Record<string, unknown>).color;
  if (!AREA_COLORS.includes(color as AreaColor)) throw new ValidationError(`El color tiene que ser uno de estos: ${AREA_COLORS.join(", ")}`);
  return { area: text(area, "El área", { max: 40 }), color: color as AreaColor };
}
