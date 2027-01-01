import { daysBetween, formatShortDate } from "../../domain/dates";
import { formatPercent, formatValue, splitValue } from "../../domain/format";
import { countsWhole, currentValue, expectedValue, nextMilestone, progress, projectedValue, status } from "../../domain/progress";
import type { Goal } from "../../domain/types";
import type { AreaLook } from "../../components/areaLook";
import { StatusBadge } from "../../components/StatusBadge";

interface Stat {
  label: string;
  value: string;
  small?: string;
}

/** La cabecera de un objetivo: la franja de su área con el título, la cifra enorme y cuatro datos rápidos. */
export function GoalBand({ goal, look, today, onBack }: { goal: Goal; look: AreaLook; today: string; onBack: () => void }) {
  const metric = goal.metric;
  const tasksDone = goal.tasks.filter((t) => t.done).length;
  const [value] = metric ? splitValue(formatValue(currentValue(goal)!, metric.unit)) : [String(tasksDone), ""];
  const target = metric ? formatValue(metric.targetValue, metric.unit) : `${goal.tasks.length} ${goal.tasks.length === 1 ? "tarea" : "tareas"}`;

  return (
    <section style={{ background: look.bg, color: look.fg }}>
      <div className="page flex flex-col gap-8 pb-10 pt-6 sm:gap-10 sm:pb-12 sm:pt-10">
        <button type="button" onClick={onBack} className="min-h-10 self-start text-sm font-bold underline-offset-4 hover:underline">
          ← Todos los objetivos
        </button>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end lg:gap-14">
          <div className="flex flex-col gap-4 sm:gap-5">
            <span className="label">
              {goal.area} · {formatShortDate(goal.startDate)} → {formatShortDate(goal.deadline)}
            </span>
            <h1 className="display text-[clamp(2.75rem,7.2vw,5.75rem)] leading-[0.92] tracking-[-0.055em]">{goal.title}</h1>
            {goal.description && <p className="max-w-[40rem] whitespace-pre-line text-[1.0625rem] leading-[1.45] opacity-85">{goal.description}</p>}
          </div>
          <div className="flex items-end justify-between gap-3 lg:flex-col-reverse lg:items-start lg:gap-4">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="display text-[clamp(8rem,20vw,13.75rem)] leading-[0.78] tracking-[-0.07em]">{value}</span>
              <span className="text-[1.0625rem] font-bold sm:text-[1.375rem]">
                / {target}
              </span>
            </p>
            <StatusBadge status={status(goal, today)} fg={look.fg} bg={look.bg} />
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-y-5 lg:grid-cols-4">
          {stats(goal, today).map((s) => (
            <div key={s.label} className="flex flex-col gap-1.5 border-l-[1.5px] px-3 sm:px-6" style={{ borderColor: look.rule }}>
              <dt className="text-xs font-bold sm:text-[0.8125rem]">{s.label}</dt>
              <dd className="m-0 flex flex-wrap items-baseline gap-x-1.5">
                <span className="display text-2xl leading-none tracking-[-0.05em] sm:text-[2.5rem]">{s.value}</span>
                {s.small && <span className="text-[0.8125rem] font-semibold">{s.small}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Con cifra: lo que tocaba hoy, el próximo hito, lo que falta hasta él y adónde se llega a este ritmo. */
function stats(goal: Goal, today: string): Stat[] {
  const metric = goal.metric;
  if (!metric) {
    const done = goal.tasks.filter((t) => t.done).length;
    return [
      { label: "Hecho", value: formatPercent(progress(goal)) },
      { label: "Tareas hechas", value: `${done}/${goal.tasks.length}` },
      { label: "Pendientes", value: String(goal.tasks.length - done) },
      { label: "Plazo", value: formatShortDate(goal.deadline) },
    ];
  }
  const whole = countsWhole(goal);
  const split = (v: number | null): [string, string] => (v === null ? ["—", ""] : splitValue(formatValue(v, metric.unit, { whole })));
  const inProgress = today >= goal.startDate && today <= goal.deadline;
  const [expected, expectedUnit] = split(inProgress ? expectedValue(goal, today) : null);
  const next = nextMilestone(goal, today);
  const [nextValue, nextUnit] = split(next?.value ?? null);
  const rising = metric.targetValue > metric.startValue;
  const current = currentValue(goal)!;
  const left = next ? Math.max(0, rising ? next.value - current : current - next.value) : null;
  const days = next ? daysBetween(today, next.date) : 0;
  const [leftValue, leftUnit] = split(left);
  const [projected, projectedUnit] = split(projectedValue(goal, today));
  return [
    { label: "Tocaba hoy", value: expected, small: expectedUnit },
    { label: "Próximo hito", value: nextValue, small: next ? [nextUnit, formatShortDate(next.date)].filter(Boolean).join(" · ") : "" },
    { label: "Te faltan", value: leftValue, small: next ? `${leftUnit ? `${leftUnit} ` : ""}en ${days} ${days === 1 ? "día" : "días"}` : "" },
    { label: "A este ritmo", value: projected, small: `${projectedUnit ? `${projectedUnit} ` : ""}el ${formatShortDate(goal.deadline)}` },
  ];
}
