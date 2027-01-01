import { formatShortDate } from "../../domain/dates";
import { formatValue, splitValue } from "../../domain/format";
import { countsWhole, planPoints, valueOn } from "../../domain/progress";
import type { Goal } from "../../domain/types";
import { SectionTitle } from "./SectionTitle";

/** Los hitos del plan con la meta al final: los pasados dicen si se llegó, y el siguiente se marca. */
export function MilestoneList({ goal, today }: { goal: Goal; today: string }) {
  const metric = goal.metric!;
  const whole = countsWhole(goal);
  const rising = metric.targetValue > metric.startValue;
  const points = planPoints(goal).slice(1);
  const nextDate = points.find((p) => p.date > today)?.date;

  return (
    <section aria-labelledby="milestones" className="flex flex-col gap-1">
      <SectionTitle id="milestones">Hitos</SectionTitle>
      <ol className="flex flex-col">
        {points.map((p, i) => {
          const reached = p.date <= today ? valueOn(goal, p.date)! : null;
          const met = reached !== null && (rising ? reached >= p.value : reached <= p.value);
          const isLast = i === points.length - 1;
          const [number, unit] = splitValue(formatValue(p.value, metric.unit, { whole }));
          const note =
            reached !== null ? (met ? "Conseguido" : `Llegaste a ${formatValue(reached, metric.unit)}`) : p.date === nextDate ? "El siguiente" : isLast ? "Meta" : "";
          const color = reached !== null ? (met ? "var(--cobalt)" : "var(--hot-text)") : p.date === nextDate ? "var(--cobalt)" : "var(--ink-3)";
          return (
            <li key={p.date} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-baseline gap-3 border-b border-[var(--line-soft)] py-3 last:border-0">
              <span className="text-sm font-bold">{formatShortDate(p.date)}</span>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="display text-[1.75rem] leading-none tracking-[-0.04em]">{number}</span>
                {unit && <span className="text-sm font-semibold">{unit}</span>}
                {note && (
                  <span className="text-[0.8125rem] font-semibold" style={{ color }}>
                    {note}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
