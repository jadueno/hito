import { inputClass } from "../../components/ui";

export interface MilestoneDraft {
  dueDate: string;
  value: string;
}

/** Los hitos del formulario: fecha y cifra por fila, con atajo para ponerlos al cierre de cada trimestre. */
export function MilestoneRows({
  rows,
  onChange,
  onFillQuarters,
}: {
  rows: MilestoneDraft[];
  onChange: (rows: MilestoneDraft[]) => void;
  onFillQuarters: () => void;
}) {
  const set = (i: number, patch: Partial<MilestoneDraft>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[0.8125rem] font-bold text-[var(--ink-2)]">Hitos</span>
        <button type="button" onClick={onFillQuarters} className="min-h-10 text-sm font-bold underline decoration-[var(--cobalt)] decoration-2 underline-offset-4">
          Uno por trimestre
        </button>
      </div>
      {rows.length === 0 && (
        <p className="text-xs text-[var(--ink-3)]">Sin hitos, el plan va en línea recta de la partida a la meta.</p>
      )}
      {rows.map((row, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
          <input
            className={inputClass}
            type="date"
            aria-label={`Fecha del hito ${i + 1}`}
            value={row.dueDate}
            onChange={(e) => set(i, { dueDate: e.target.value })}
            required
          />
          <input
            className={inputClass}
            inputMode="decimal"
            aria-label={`Cifra del hito ${i + 1}`}
            value={row.value}
            onChange={(e) => set(i, { value: e.target.value })}
            required
          />
          <button
            type="button"
            onClick={() => onChange(rows.filter((_, j) => j !== i))}
            aria-label={`Quitar el hito ${i + 1}`}
            className="flex size-10 items-center justify-center text-lg text-[var(--ink-3)] hover:bg-[var(--ink)] hover:text-white"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...rows, { dueDate: "", value: "" }])}
        className="min-h-10 self-start text-sm font-bold underline decoration-[var(--cobalt)] decoration-2 underline-offset-4"
      >
        + Añadir hito
      </button>
    </div>
  );
}
