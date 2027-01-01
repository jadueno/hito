import { formatShortDate } from "../../domain/dates";
import { formatPercent, formatValue, index2, splitValue } from "../../domain/format";
import { countsWhole, currentValue, expectedProgress, nextMilestone, progress, status } from "../../domain/progress";
import type { Goal } from "../../domain/types";
import type { AreaLook } from "../../components/areaLook";
import { StatusBadge } from "../../components/StatusBadge";
import { Track } from "../../components/Track";

/**
 * Un objetivo dentro de su franja: número, estado, título, cifra enorme, barra con la raya de hoy y el
 * siguiente hito. Separados por rayas finas: arriba en el móvil, a la izquierda en columnas.
 */
export function GoalCard({ goal, number, today, look, onOpen }: { goal: Goal; number: number; today: string; look: AreaLook; onOpen: () => void }) {
  const done = progress(goal);
  const expected = today >= goal.startDate ? expectedProgress(goal, today) : null;
  const next = nextMilestone(goal, today);
  const metric = goal.metric;
  const tasksDone = goal.tasks.filter((t) => t.done).length;
  const [value] = metric ? splitValue(formatValue(currentValue(goal)!, metric.unit)) : [String(tasksDone), ""];
  const target = metric
    ? formatValue(metric.targetValue, metric.unit)
    : `${goal.tasks.length} ${goal.tasks.length === 1 ? "tarea" : "tareas"}`;
  const nextText = metric && next ? `${formatShortDate(next.date)} → ${formatValue(next.value, metric.unit, { whole: countsWhole(goal) })}` : `plazo ${formatShortDate(goal.deadline)}`;

  return (
    <li className="border-t-[1.5px] md:border-l-[1.5px] md:border-t-0" style={{ borderColor: look.rule }}>
      <button
        type="button"
        onClick={onOpen}
        className="group flex h-full w-full flex-col gap-3.5 py-5 text-left md:px-7 md:py-0"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold tracking-[0.06em]">{index2(number)}</span>
          <StatusBadge status={status(goal, today)} fg={look.fg} bg={look.bg} />
        </div>
        <h3 className="headline text-[1.0625rem] leading-[1.2] underline-offset-4 group-hover:underline sm:text-[1.1875rem] md:min-h-[2.9rem]">{goal.title}</h3>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="display text-[3.75rem] leading-[0.85] tracking-[-0.06em] sm:text-[4.5rem]">{value}</span>
          <span className="text-sm font-semibold">
            / {target}
          </span>
        </p>
        <Track done={done} expected={expected} color={look.fg} track={look.track} label={`${goal.title}: ${formatPercent(done)} hecho`} />
        <span className="text-[0.8125rem] font-semibold">Próximo: {nextText}</span>
      </button>
    </li>
  );
}
