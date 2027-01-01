import { useEffect, useState } from "react";
import { session, setUnauthorizedHandler } from "./data/api";
import { useGoals } from "./data/useGoals";
import { formatLongDate, todayIso } from "./domain/dates";
import type { AreaColor, GoalInput } from "./domain/types";
import { areaColors } from "./components/areaLook";
import { Modal } from "./components/Modal";
import { PullToRefresh } from "./components/PullToRefresh";
import { BrandMark, Button } from "./components/ui";
import { GoalForm } from "./features/goal/GoalForm";
import { GoalScreen } from "./features/goal/GoalScreen";
import { LoginScreen } from "./features/login/LoginScreen";
import { YearScreen } from "./features/year/YearScreen";

/** Rutas con el hash (#/objetivo/<id>), para que atrás del navegador y los enlaces funcionen sin router. */
function useHashRoute(): [string, (path: string) => void] {
  const [path, setPath] = useState(() => window.location.hash.slice(1) || "/");
  useEffect(() => {
    const onChange = () => setPath(window.location.hash.slice(1) || "/");
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return [path, (next) => (window.location.hash = next)];
}

export function App() {
  const [signedIn, setSignedIn] = useState(() => session.get() !== null);
  useEffect(() => setUnauthorizedHandler(() => setSignedIn(false)), []);
  if (!signedIn) return <LoginScreen onSignedIn={() => setSignedIn(true)} />;
  return (
    <Goals
      onSignOut={() => {
        session.clear();
        setSignedIn(false);
      }}
    />
  );
}

function Goals({ onSignOut }: { onSignOut: () => void }) {
  const { goals, colorSettings, error, reload, actions } = useGoals();
  const [path, go] = useHashRoute();
  const [creating, setCreating] = useState(false);
  const today = todayIso();
  const thisYear = Number(today.slice(0, 4));
  const [year, setYear] = useState(thisYear);

  useEffect(() => window.scrollTo(0, 0), [path]);

  const goalId = path.startsWith("/objetivo/") ? path.slice("/objetivo/".length) : null;
  const goal = goalId && goals ? goals.find((g) => g.id === goalId) : undefined;
  const areas = [...new Set((goals ?? []).map((g) => g.area))];
  const colors = areaColors(areas, colorSettings);
  const years = [...new Set([thisYear, ...(goals ?? []).flatMap((g) => [Number(g.startDate.slice(0, 4)), Number(g.deadline.slice(0, 4))])])].sort();

  async function create(input: GoalInput, color: AreaColor) {
    const created = await actions.createGoal(input);
    if (colors[input.area] !== color) await actions.setAreaColor(input.area, color);
    setCreating(false);
    go(`/objetivo/${created.id}`);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <PullToRefresh onRefresh={reload} />
      <header className="page flex items-center justify-between gap-4 py-4 sm:py-6">
        <a href="#/" aria-label="Hito, ir al año">
          <BrandMark />
        </a>
        <div className="flex items-center gap-6 text-sm font-semibold">
          <span className="hidden text-[var(--ink-3)] sm:inline">{formatLongDate(today)}</span>
          <button type="button" onClick={onSignOut} className="min-h-10 text-[var(--ink-3)] hover:text-[var(--ink)]">
            Salir
          </button>
        </div>
      </header>

      <main className="flex-1">
        {error && !goals ? (
          <div role="alert" className="page flex flex-col items-start gap-4 py-10">
            <p className="text-lg font-semibold">{error}</p>
            <Button tone="ink" onClick={() => void reload()}>
              Reintentar
            </Button>
          </div>
        ) : !goals ? (
          <p className="page py-10 text-sm font-semibold text-[var(--ink-3)]" aria-live="polite">
            Cargando objetivos…
          </p>
        ) : goalId && !goal ? (
          <div className="page flex flex-col items-start gap-4 py-10">
            <p className="display text-4xl leading-none">Ese objetivo no existe o se ha borrado.</p>
            <Button tone="ink" onClick={() => go("/")}>
              Volver al año
            </Button>
          </div>
        ) : goal ? (
          <GoalScreen goal={goal} areas={areas} colors={colors} today={today} actions={actions} onBack={() => go("/")} />
        ) : (
          <YearScreen goals={goals} areas={areas} colors={colors} year={year} years={years} today={today} onYear={setYear} onOpen={(id) => go(`/objetivo/${id}`)} onNew={() => setCreating(true)} />
        )}
      </main>

      {creating && (
        <Modal title="Nuevo objetivo" onClose={() => setCreating(false)}>
          <GoalForm areas={areas} colors={colors} onSubmit={create} onCancel={() => setCreating(false)} />
        </Modal>
      )}
    </div>
  );
}
