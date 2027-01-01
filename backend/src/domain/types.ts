/** Fechas siempre como texto "YYYY-MM-DD": un día del calendario, sin hora ni zona horaria. */
export type IsoDate = string;

/** Una cifra a la que hay que llegar en una fecha, dentro del plan de un objetivo. */
export interface Milestone {
  id: string;
  dueDate: IsoDate;
  targetValue: number;
}

/** Lo que marcaba la cifra de un objetivo en un día concreto, apuntado a mano. */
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

/**
 * La cifra que mide un objetivo, si la tiene. Sin cifra, el objetivo avanza con sus tareas.
 * Puede ir hacia arriba (clientes, seguidores) o hacia abajo (una deuda): lo dice el orden
 * entre `startValue` y `targetValue`.
 */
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

/** Lo que se puede escribir de un objetivo desde el formulario. Apuntes y tareas van aparte. */
export interface GoalInput {
  title: string;
  area: string;
  description: string;
  startDate: IsoDate;
  deadline: IsoDate;
  metric: Metric | null;
  milestones: { dueDate: IsoDate; targetValue: number }[];
}

export interface CheckInInput {
  date: IsoDate;
  value: number;
  note: string;
}

export interface TaskInput {
  title: string;
  dueDate: IsoDate | null;
}
