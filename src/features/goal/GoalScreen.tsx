import { useState } from "react";
import type { AreaColor, Goal, GoalInput } from "../../domain/types";
import type { GoalActions } from "../../data/useGoals";
import { areaLook } from "../../components/areaLook";
import { Modal } from "../../components/Modal";
import { Button } from "../../components/ui";
import { CheckInPanel } from "./CheckInPanel";
import { GoalBand } from "./GoalBand";
import { GoalForm } from "./GoalForm";
import { MilestoneList } from "./MilestoneList";
import { PlanChart } from "./PlanChart";
import { TaskPanel } from "./TaskPanel";

interface Props {
  goal: Goal;
  areas: string[];
  colors: Record<string, AreaColor>;
  today: string;
  actions: GoalActions;
  onBack: () => void;
}

/** Un objetivo a fondo: su franja de color, la gráfica del plan y, debajo, hitos, apuntes y tareas. */
export function GoalScreen({ goal, areas, colors, today, actions, onBack }: Props) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const look = areaLook(colors[goal.area]);
  const metric = goal.metric;

  async function save(input: GoalInput, color: AreaColor) {
    await actions.updateGoal(goal.id, input);
    if (colors[input.area] !== color) await actions.setAreaColor(input.area, color);
    setEditing(false);
  }

  async function remove() {
    await actions.removeGoal(goal.id);
    onBack();
  }

  return (
    <div className="flex flex-col">
      <GoalBand goal={goal} look={look} today={today} onBack={onBack} />

      <div className="page flex flex-col gap-12 py-10 sm:py-12">
        {metric && <PlanChart goal={goal} today={today} look={look} />}
        <div
          className={
            metric
              ? "grid gap-12 lg:grid-cols-3 lg:gap-0 lg:[&>*]:px-8 lg:[&>*:first-child]:pl-0 lg:[&>*:last-child]:pr-0 lg:[&>*+*]:border-l-[1.5px] lg:[&>*+*]:border-[var(--line-soft)]"
              : "max-w-2xl"
          }
        >
          {metric && <MilestoneList goal={goal} today={today} />}
          {metric && <CheckInPanel goal={goal} actions={actions} />}
          <TaskPanel goal={goal} actions={actions} today={today} />
        </div>
      </div>

      <div className="border-t-[1.5px] border-[var(--line)]">
        <div className="page flex flex-wrap gap-2 py-4">
          <Button onClick={() => setEditing(true)}>Editar objetivo</Button>
          <Button tone="danger" onClick={() => setDeleting(true)}>
            Borrar
          </Button>
        </div>
      </div>

      {editing && (
        <Modal title="Editar objetivo" onClose={() => setEditing(false)}>
          <GoalForm initial={goal} areas={areas} colors={colors} onSubmit={save} onCancel={() => setEditing(false)} />
        </Modal>
      )}
      {deleting && (
        <Modal title="¿Borrar este objetivo?" onClose={() => setDeleting(false)}>
          <p className="text-[var(--ink-2)]">Se borran también sus hitos, apuntes y tareas. No se puede deshacer.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button onClick={() => setDeleting(false)}>Cancelar</Button>
            <Button tone="ink" onClick={() => void remove()}>
              Borrar objetivo
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
