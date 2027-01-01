import type { AreaColorSetting, CheckIn, CheckInInput, Goal, GoalInput, Task, TaskInput } from "./types.js";

/** Dónde viven los objetivos. Hay una sola persona usando la app, así que no hay dueño por fila. */
export interface GoalRepository {
  list(): Promise<Goal[]>;
  find(id: string): Promise<Goal | null>;
  create(input: GoalInput): Promise<Goal>;
  /** Sustituye el objetivo entero, hitos incluidos. Devuelve null si no existe. */
  update(id: string, input: GoalInput): Promise<Goal | null>;
  remove(id: string): Promise<boolean>;

  /** Null si el objetivo no existe. */
  addCheckIn(goalId: string, input: CheckInInput): Promise<CheckIn | null>;
  removeCheckIn(id: string): Promise<boolean>;

  addTask(goalId: string, input: TaskInput): Promise<Task | null>;
  setTaskDone(id: string, done: boolean): Promise<Task | null>;
  removeTask(id: string): Promise<boolean>;
}

/** El color elegido para cada área. */
export interface AreaRepository {
  listColors(): Promise<AreaColorSetting[]>;
  /** Crea o cambia el color de un área. */
  setColor(setting: AreaColorSetting): Promise<AreaColorSetting>;
}
