import { useState, type FormEvent } from "react";
import { formatShortDate, todayIso } from "../../domain/dates";
import { formatValue } from "../../domain/format";
import type { Goal } from "../../domain/types";
import { SectionTitle } from "./SectionTitle";
import { Button, ErrorText, Field, inputClass } from "../../components/ui";
import type { GoalActions } from "../../data/useGoals";

/** Apuntar la cifra de hoy (o de otro día) y ver los apuntes anteriores, del más nuevo al más viejo. */
export function CheckInPanel({ goal, actions }: { goal: Goal; actions: GoalActions }) {
  const unit = goal.metric!.unit;
  const [date, setDate] = useState(todayIso());
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await actions.addCheckIn(goal.id, { date, value: value.trim() === "" ? NaN : Number(value.replace(",", ".")), note });
      setValue("");
      setNote("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="checkins" className="flex flex-col gap-4">
      <SectionTitle id="checkins">Apuntes</SectionTitle>
      <form onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)_7rem] gap-2">
        <Field label="Día">
          <input className={inputClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <Field label={unit ? `Cifra (${unit})` : "Cifra"}>
          <input className={inputClass} inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} required />
        </Field>
        <div className="col-span-2">
          <Field label="Nota (opcional)">
            <input className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Qué ha pasado" />
          </Field>
        </div>
        <Button tone="ink" type="submit" disabled={busy} className="col-span-2">
          {busy ? "Apuntando…" : "Apuntar"}
        </Button>
        <div className="col-span-2">
          <ErrorText>{error}</ErrorText>
        </div>
      </form>

      {goal.checkIns.length === 0 ? (
        <p className="text-sm text-[var(--ink-3)]">Aún no hay apuntes. Apunta la cifra de hoy para ver si vas según el plan.</p>
      ) : (
        <ul className="flex flex-col">
          {[...goal.checkIns].reverse().map((c) => (
            <li key={c.id} className="flex items-baseline gap-3 border-t border-[var(--line-soft)] py-2">
              <span className="w-14 shrink-0 text-[0.8125rem] font-bold text-[var(--ink-3)]">{formatShortDate(c.date)}</span>
              <span className="display shrink-0 text-[1.375rem] tracking-[-0.04em]">{formatValue(c.value, unit)}</span>
              <span className="min-w-0 flex-1 text-sm leading-snug">{c.note}</span>
              <button
                type="button"
                onClick={() => void actions.removeCheckIn(c.id)}
                aria-label={`Borrar el apunte del ${formatShortDate(c.date)}`}
                className="flex size-10 shrink-0 items-center justify-center self-center text-lg text-[var(--ink-3)] hover:bg-[var(--ink)] hover:text-white"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
