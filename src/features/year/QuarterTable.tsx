import { formatValue } from "../../domain/format";
import { countsWhole, quarterReview } from "../../domain/progress";
import type { Goal } from "../../domain/types";

const QUARTERS = [
  { name: "T1", end: "31 mar" },
  { name: "T2", end: "30 jun" },
  { name: "T3", end: "30 sep" },
  { name: "T4", end: "31 dic" },
];

/**
 * La revisión trimestral: para cada objetivo con cifra, lo que pedía el plan al cierre de cada trimestre y
 * lo que hubo de verdad, en cobalto si llegó y en naranja si se quedó corto.
 */
export function QuarterTable({ goals, year, today }: { goals: Goal[]; year: number; today: string }) {
  const measured = goals.filter((g) => g.metric);
  if (measured.length === 0) return null;

  return (
    <section aria-labelledby="quarters" className="page flex flex-col gap-5 py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-[1.5px] border-[var(--line)] pb-3.5">
        <h2 id="quarters" className="display text-[2rem] leading-none tracking-[-0.04em] sm:text-[2.5rem]">
          Por trimestres
        </h2>
        <p className="flex items-center gap-5 text-[0.8125rem] font-semibold text-[var(--ink-3)]">
          <span>Gris: el plan</span>
          <span className="font-extrabold text-[var(--cobalt)]">Llegó</span>
          <span className="font-extrabold text-[var(--hot-text)]">Se quedó corto</span>
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse">
          <thead>
            <tr>
              <th scope="col" className="py-3 pr-4 text-left text-[0.8125rem] font-bold text-[var(--ink-3)]">
                Objetivo
              </th>
              {QUARTERS.map((q) => (
                <th key={q.name} scope="col" className="px-3 py-3 text-right">
                  <span className="display block text-xl leading-none">{q.name}</span>
                  <span className="text-xs font-semibold text-[var(--ink-3)]">{q.end}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {measured.map((goal) => {
              const unit = goal.metric!.unit;
              const whole = countsWhole(goal);
              const rising = goal.metric!.targetValue > goal.metric!.startValue;
              return (
                <tr key={goal.id} className="border-t border-[var(--line-soft)]">
                  <th scope="row" className="headline py-3 pr-4 text-left text-[0.9375rem]">
                    {goal.title}
                  </th>
                  {quarterReview(goal, year, today).map((cell) => {
                    const met = cell.actual !== null && cell.planned !== null && (rising ? cell.actual >= cell.planned : cell.actual <= cell.planned);
                    return (
                      <td key={cell.end} className="px-3 py-3 text-right align-top text-sm tabular-nums">
                        <span className="block font-semibold text-[var(--ink-3)]">{cell.planned === null ? "—" : formatValue(cell.planned, unit, { whole })}</span>
                        {cell.actual !== null && (
                          <span className={`display mt-0.5 block text-lg leading-tight tracking-[-0.03em] ${met ? "text-[var(--cobalt)]" : "text-[var(--hot-text)]"}`}>
                            {formatValue(cell.actual, unit)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
