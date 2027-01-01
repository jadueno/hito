import type { GoalRepository } from "../domain/ports.js";
import { parseCheckInInput, parseGoalInput, parseTaskInput, ValidationError } from "../domain/rules.js";
import type { CheckIn, Goal, Task } from "../domain/types.js";

/** Lo pedido no existe (o ya se borró). */
export class NotFoundError extends Error {}

function found<T>(value: T | null | false, what: string): T {
  if (!value) throw new NotFoundError(`${what} no existe`);
  return value;
}

/** Casos de uso de Hito: validan con las reglas del dominio y delegan el guardado en el repositorio. */
export function createGoalService(repo: GoalRepository) {
  return {
    list: (): Promise<Goal[]> => repo.list(),

    create: (raw: unknown): Promise<Goal> => repo.create(parseGoalInput(raw)),

    async update(id: string, raw: unknown): Promise<Goal> {
      return found(await repo.update(id, parseGoalInput(raw)), "El objetivo");
    },

    async remove(id: string): Promise<void> {
      found(await repo.remove(id), "El objetivo");
    },

    async addCheckIn(goalId: string, raw: unknown): Promise<CheckIn> {
      const input = parseCheckInInput(raw);
      const goal = found(await repo.find(goalId), "El objetivo");
      if (!goal.metric) throw new ValidationError("Este objetivo no tiene cifra que apuntar: avanza con sus tareas");
      return found(await repo.addCheckIn(goalId, input), "El objetivo");
    },

    async removeCheckIn(id: string): Promise<void> {
      found(await repo.removeCheckIn(id), "El apunte");
    },

    async addTask(goalId: string, raw: unknown): Promise<Task> {
      return found(await repo.addTask(goalId, parseTaskInput(raw)), "El objetivo");
    },

    async setTaskDone(id: string, done: unknown): Promise<Task> {
      return found(await repo.setTaskDone(id, done === true), "La tarea");
    },

    async removeTask(id: string): Promise<void> {
      found(await repo.removeTask(id), "La tarea");
    },
  };
}

export type GoalService = ReturnType<typeof createGoalService>;
