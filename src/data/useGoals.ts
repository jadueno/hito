import { useCallback, useEffect, useState } from "react";
import type { AreaColor, AreaColorSetting, Goal, GoalInput } from "../domain/types";
import { request } from "./api";

export interface GoalActions {
  createGoal(input: GoalInput): Promise<Goal>;
  updateGoal(id: string, input: GoalInput): Promise<void>;
  removeGoal(id: string): Promise<void>;
  addCheckIn(goalId: string, input: { date: string; value: number; note: string }): Promise<void>;
  removeCheckIn(id: string): Promise<void>;
  addTask(goalId: string, input: { title: string; dueDate: string | null }): Promise<void>;
  setTaskDone(id: string, done: boolean): Promise<void>;
  removeTask(id: string): Promise<void>;
  setAreaColor(area: string, color: AreaColor): Promise<void>;
}

/**
 * Los objetivos, el color de cada área y lo que se puede hacer con ellos. Tras cada cambio se vuelve a pedir la lista entera: son
 * pocos objetivos de una sola persona, y así lo que se ve es siempre lo que hay guardado.
 */
export function useGoals() {
  const [goals, setGoals] = useState<Goal[] | null>(null);
  const [colorSettings, setColorSettings] = useState<AreaColorSetting[]>([]);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const [list, colors] = await Promise.all([request<Goal[]>("/goals"), request<AreaColorSetting[]>("/areas")]);
      setColorSettings(colors);
      setGoals(list);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    void reload();
    // Al volver a la app (desde otra app o con el móvil bloqueado) se trae lo último, sin tener que cerrarla.
    const onVisible = () => document.visibilityState === "visible" && void reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reload]);

  const after = <A extends unknown[], R>(fn: (...args: A) => Promise<R>) =>
    async (...args: A): Promise<R> => {
      const result = await fn(...args);
      await reload();
      return result;
    };

  const actions: GoalActions = {
    createGoal: after((input: GoalInput) => request<Goal>("/goals", { method: "POST", body: input })),
    updateGoal: after(async (id: string, input: GoalInput) => {
      await request(`/goals/${id}`, { method: "PUT", body: input });
    }),
    removeGoal: after((id: string) => request<void>(`/goals/${id}`, { method: "DELETE" })),
    addCheckIn: after(async (goalId: string, input: { date: string; value: number; note: string }) => {
      await request(`/goals/${goalId}/check-ins`, { method: "POST", body: input });
    }),
    removeCheckIn: after((id: string) => request<void>(`/check-ins/${id}`, { method: "DELETE" })),
    addTask: after(async (goalId: string, input: { title: string; dueDate: string | null }) => {
      await request(`/goals/${goalId}/tasks`, { method: "POST", body: input });
    }),
    setTaskDone: after(async (id: string, done: boolean) => {
      await request(`/tasks/${id}`, { method: "PUT", body: { done } });
    }),
    removeTask: after((id: string) => request<void>(`/tasks/${id}`, { method: "DELETE" })),
    setAreaColor: after(async (area: string, color: AreaColor) => {
      await request(`/areas/${encodeURIComponent(area)}`, { method: "PUT", body: { color } });
    }),
  };

  return { goals, colorSettings, error, reload, actions };
}
