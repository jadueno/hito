import { useState, type FormEvent } from "react";
import { formatShortDate } from "../../domain/dates";
import type { Goal } from "../../domain/types";
import { SectionTitle } from "./SectionTitle";
import { Button, ErrorText, inputClass } from "../../components/ui";
import type { GoalActions } from "../../data/useGoals";

/** Las tareas de un objetivo: lo concreto que hay que hacer para llegar. Se marcan con un toque. */
export function TaskPanel({ goal, actions, today }: { goal: Goal; actions: GoalActions; today: string }) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  // Lo marcado se ve al momento, sin esperar al servidor; si falla, vuelve a como estaba.
  const [toggling, setToggling] = useState<Record<string, boolean>>({});

  async function toggle(id: string, done: boolean) {
    setToggling((t) => ({ ...t, [id]: done }));
    setError(null);
    try {
      await actions.setTaskDone(id, done);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setToggling(({ [id]: _, ...rest }) => rest);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await actions.addTask(goal.id, { title, dueDate: dueDate || null });
      setTitle("");
      setDueDate("");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const isDone = (t: { id: string; done: boolean }) => toggling[t.id] ?? t.done;
  const pending = goal.tasks.filter((t) => !isDone(t));
  const done = goal.tasks.filter(isDone);

  return (
    <section aria-labelledby="tasks" className="flex flex-col gap-4">
      <SectionTitle id="tasks" aside={goal.tasks.length > 0 && <span className="text-[0.8125rem] font-bold">{done.length} de {goal.tasks.length}</span>}>
        Tareas
      </SectionTitle>
      {goal.tasks.length > 0 && (
        <ul className="flex flex-col">
          {[...pending, ...done].map((t) => {
            const checked = isDone(t);
            const late = !checked && t.dueDate !== null && t.dueDate < today;
            return (
              <li key={t.id} className="flex items-center gap-3 border-b border-[var(--line-soft)] py-1.5">
                <label className="flex min-h-10 flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => void toggle(t.id, e.target.checked)}
                    className="size-5 shrink-0 accent-[var(--ink)]"
                  />
                  <span className={`text-[0.9375rem] font-semibold ${checked ? "text-[var(--placeholder)] line-through" : ""}`}>{t.title}</span>
                </label>
                {t.dueDate && (
                  <span className={`shrink-0 text-xs font-bold ${late ? "bg-[var(--hot)] px-1.5 py-0.5 text-[var(--ink)]" : "text-[var(--ink-3)]"}`}>
                    {late ? "Se pasó el " : ""}
                    {formatShortDate(t.dueDate)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void actions.removeTask(t.id)}
                  aria-label={`Borrar la tarea ${t.title}`}
                  className="flex size-10 shrink-0 items-center justify-center text-lg text-[var(--ink-3)] hover:bg-[var(--ink)] hover:text-white"
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <input className={`${inputClass} col-span-2`} aria-label="Nueva tarea" placeholder="Nueva tarea" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input className={inputClass} type="date" aria-label="Fecha de la tarea (opcional)" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <Button type="submit">Añadir</Button>
      </form>
      <ErrorText>{error}</ErrorText>
    </section>
  );
}
