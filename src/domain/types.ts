/** Mismo modelo que la API (backend/src/domain/types.ts). Fechas como texto "YYYY-MM-DD". */
export type IsoDate = string;

export interface Milestone {
  id: string;
  dueDate: IsoDate;
  targetValue: number;
}

export interface CheckIn {
  id: string;
  date: IsoDate;
  value: number;
  note: string;
}

export interface Task {
  id: string;
  title: string;
  dueDate: IsoDate | null;
  done: boolean;
}

export interface Metric {
  unit: string;
  startValue: number;
  targetValue: number;
}

export interface Goal {
  id: string;
  title: string;
  area: string;
  description: string;
  startDate: IsoDate;
  deadline: IsoDate;
  metric: Metric | null;
  milestones: Milestone[];
  checkIns: CheckIn[];
  tasks: Task[];
}

export interface GoalInput {
  title: string;
  area: string;
  description: string;
  startDate: IsoDate;
  deadline: IsoDate;
  metric: Metric | null;
  milestones: { dueDate: IsoDate; targetValue: number }[];
}

/** Mismos colores que la API (backend/src/domain/types.ts). */
export const AREA_COLORS = ["azul", "lima", "naranja", "negro", "rojo", "verde"] as const;
export type AreaColor = (typeof AREA_COLORS)[number];

export interface AreaColorSetting {
  area: string;
  color: AreaColor;
}
