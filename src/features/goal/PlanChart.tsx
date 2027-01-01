import type { ReactNode } from "react";
import { dayNumber, formatShortDate } from "../../domain/dates";
import { formatValue } from "../../domain/format";
import { countsWhole, expectedValue, planPoints } from "../../domain/progress";
import type { Goal } from "../../domain/types";
import type { AreaLook } from "../../components/areaLook";
import { SectionTitle } from "./SectionTitle";

const W = 1000;
const H = 280; // Unidades del dibujo; el alto real lo da el CSS.
const PAD = { top: 12, right: 8, bottom: 8, left: 8 };

/**
 * El plan (línea discontinua por los hitos) contra lo apuntado (línea gruesa del color del área), con la
 * raya naranja de hoy. Dibujado a mano en SVG: una sola gráfica no justifica una librería.
 */
export function PlanChart({ goal, today, look }: { goal: Goal; today: string; look: AreaLook }) {
  const metric = goal.metric;
  if (!metric) return null;
  const plan = planPoints(goal);
  const real = [{ date: goal.startDate, value: metric.startValue }, ...goal.checkIns.map((c) => ({ date: c.date, value: c.value }))];

  const values = [...plan, ...real].map((p) => p.value);
  const [lo, hi] = [Math.min(...values), Math.max(...values)];
  const x0 = dayNumber(goal.startDate);
  const x1 = dayNumber(goal.deadline);
  const x = (date: string) => PAD.left + ((dayNumber(date) - x0) / (x1 - x0)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - (v - lo) / (hi - lo || 1)) * (H - PAD.top - PAD.bottom);
  const path = (pts: { date: string; value: number }[]) => pts.map((p, i) => `${i ? "L" : "M"}${x(p.date).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const showToday = today > goal.startDate && today < goal.deadline;
  const last = real.at(-1)!;
  const base = H - PAD.bottom;

  const summary =
    `Plan de ${formatValue(metric.startValue, metric.unit)} a ${formatValue(metric.targetValue, metric.unit)} ` +
    `entre el ${formatShortDate(goal.startDate)} y el ${formatShortDate(goal.deadline)}. ` +
    (goal.checkIns.length ? `Último apunte: ${formatValue(last.value, metric.unit)} el ${formatShortDate(last.date)}.` : "Sin apuntes todavía.") +
    (showToday ? ` Hoy el plan pide ${formatValue(expectedValue(goal, today)!, metric.unit, { whole: countsWhole(goal) })}.` : "");

  return (
    <section aria-labelledby="plan" className="flex flex-col gap-4">
      <SectionTitle
        id="plan"
        aside={
          <span className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] font-semibold text-[var(--ink-3)]">
            <Legend swatch={<span className="w-5 border-t-2 border-dashed border-[var(--ink)]" />}>Plan</Legend>
            <Legend swatch={<span className="h-1.5 w-5" style={{ background: look.chart }} />}>Lo apuntado</Legend>
            {showToday && <Legend swatch={<span className="h-3.5 w-0.5 bg-[var(--hot)]" />}>Hoy</Legend>}
          </span>
        }
      >
        Plan y lo apuntado
      </SectionTitle>
      <figure className="m-0 flex flex-col gap-2">
        {/* La gráfica se estira al ancho y a un alto fijo; las rayas no engordan y los hitos van en HTML para no deformarse. */}
        <div className="relative h-[13rem] sm:h-[17.5rem]">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" role="img" aria-label={summary}>
            <line x1={PAD.left} x2={W - PAD.right} y1={base} y2={base} stroke="var(--ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            {plan.slice(1, -1).map((p) => (
              <line key={p.date} x1={x(p.date)} x2={x(p.date)} y1={PAD.top} y2={base} stroke="var(--line-soft)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            ))}
            {goal.checkIns.length > 0 && (
              <path d={`${path(real)} L${x(last.date).toFixed(1)},${base} L${x(goal.startDate).toFixed(1)},${base} Z`} fill={look.fill} />
            )}
            <path d={path(plan)} fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />
            {showToday && <line x1={x(today)} x2={x(today)} y1={0} y2={base} stroke="var(--hot)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />}
            {goal.checkIns.length > 0 && (
              <path d={path(real)} fill="none" stroke={look.chart} strokeWidth="5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            )}
          </svg>
          {plan.slice(1).map((p) => (
            <span
              key={p.date}
              aria-hidden="true"
              className="absolute size-3 -translate-x-1/2 -translate-y-1/2 border-2 border-[var(--ink)] bg-white"
              style={{ left: `${(x(p.date) / W) * 100}%`, top: `${(y(p.value) / H) * 100}%` }}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs font-semibold text-[var(--ink-3)]">
          <span>{formatShortDate(goal.startDate)}</span>
          <span>{formatShortDate(goal.deadline)}</span>
        </div>
      </figure>
    </section>
  );
}

function Legend({ swatch, children }: { swatch: ReactNode; children: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      {swatch}
      {children}
    </span>
  );
}
