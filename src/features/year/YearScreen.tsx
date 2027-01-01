import { formatPercent } from "../../domain/format";
import { goalsOfYear, status, yearProgress } from "../../domain/progress";
import type { AreaColor, Goal } from "../../domain/types";
import { areaLook } from "../../components/areaLook";
import { Button } from "../../components/ui";
import { GoalCard } from "./GoalCard";
import { QuarterTable } from "./QuarterTable";
import { yearSummary } from "./yearSummary";

interface Props {
  goals: Goal[];
  areas: string[];
  colors: Record<string, AreaColor>;
  year: number;
  years: number[];
  today: string;
  onYear: (year: number) => void;
  onOpen: (id: string) => void;
  onNew: () => void;
}

/** La pantalla principal: el año en grande, una frase con cómo va, y cada área en su franja de color. */
export function YearScreen({ goals, areas, colors, year, years, today, onYear, onOpen, onNew }: Props) {
  const ofYear = goalsOfYear(goals, year);
  const inYear = today.startsWith(String(year));
  const elapsed = inYear ? yearProgress(today) : today > `${year}-12-31` ? 1 : 0;
  const yearAreas = areas.filter((a) => ofYear.some((g) => g.area === a));
  const numberOf = new Map(yearAreas.flatMap((a) => ofYear.filter((g) => g.area === a)).map((g, i) => [g.id, i + 1]));

  return (
    <div className="flex flex-col">
      <section className="page flex flex-col justify-between gap-8 pb-10 pt-4 sm:pt-6 lg:flex-row lg:items-end lg:pb-12">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1">
            <YearStep to={year - 1} years={years} onYear={onYear} label="Año anterior">
              ←
            </YearStep>
            <YearStep to={year + 1} years={years} onYear={onYear} label="Año siguiente">
              →
            </YearStep>
          </div>
          <h1 className="display -ml-[0.06em] text-[clamp(7.5rem,30vw,16.25rem)] leading-[0.8] tracking-[-0.07em]">{year}</h1>
        </div>
        <div className="flex flex-col gap-5 lg:max-w-[27rem] lg:pb-3.5">
          {ofYear.length > 0 && <p className="text-[1.375rem] font-bold leading-[1.12] tracking-[-0.03em] sm:text-[1.875rem]">{yearSummary(ofYear.map((g) => status(g, today)))}</p>}
          <div className="flex items-center gap-3">
            <div className="relative h-2 flex-1 bg-[var(--line-soft)]">
              <div className="absolute inset-y-0 left-0 bg-[var(--ink)]" style={{ width: `${elapsed * 100}%` }} />
            </div>
            <span className="text-[0.8125rem] font-bold">{inYear ? `${formatPercent(elapsed)} del año` : elapsed === 1 ? "Año cerrado" : "Aún no ha empezado"}</span>
          </div>
          <Button tone="ink" onClick={onNew} className="self-start">
            + Nuevo objetivo
          </Button>
        </div>
      </section>

      {ofYear.length === 0 ? (
        <section className="bg-[var(--ink)] py-12 text-white sm:py-16">
          <div className="page flex flex-col items-start gap-4">
            <p className="display text-5xl leading-[0.9] sm:text-6xl">Sin objetivos para {year}.</p>
            <p className="max-w-md text-white/75">Empieza por uno que se mida con una cifra y pártelo en hitos por trimestre.</p>
            <Button onClick={onNew}>Crear el primero</Button>
          </div>
        </section>
      ) : (
        yearAreas.map((area, a) => {
          const look = areaLook(colors[area]);
          const list = ofYear.filter((g) => g.area === area);
          return (
            <section key={area} aria-labelledby={`area-${a}`} style={{ background: look.bg, color: look.fg }}>
              <div className="page grid gap-2 py-8 sm:py-12 lg:grid-cols-[16.25rem_minmax(0,1fr)] lg:gap-10">
                <div className="flex items-baseline justify-between gap-4 pb-4 lg:flex-col lg:justify-between lg:pb-0">
                  <h2 id={`area-${a}`} className="display text-[2.5rem] leading-[0.9] tracking-[-0.05em] sm:text-[3.25rem]">
                    {area}
                  </h2>
                  <span className="text-[0.8125rem] font-bold">
                    {list.length} {list.length === 1 ? "objetivo" : "objetivos"}
                  </span>
                </div>
                <ul className="grid gap-y-0 md:grid-cols-2 md:gap-y-10 xl:grid-cols-3">
                  {list.map((g) => (
                    <GoalCard key={g.id} goal={g} number={numberOf.get(g.id)!} today={today} look={look} onOpen={() => onOpen(g.id)} />
                  ))}
                </ul>
              </div>
            </section>
          );
        })
      )}

      <QuarterTable goals={ofYear} year={year} today={today} />
    </div>
  );
}

function YearStep({ to, years, onYear, label, children }: { to: number; years: number[]; onYear: (y: number) => void; label: string; children: string }) {
  return (
    <button
      type="button"
      onClick={() => onYear(to)}
      disabled={!years.includes(to)}
      aria-label={label}
      className="flex size-10 items-center justify-center text-lg font-extrabold hover:bg-[var(--ink)] hover:text-white disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-inherit"
    >
      {children}
    </button>
  );
}
