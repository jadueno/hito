import { useState, type FormEvent } from "react";
import { quarterEnds, todayIso } from "../../domain/dates";
import { AREA_COLORS, type AreaColor, type Goal, type GoalInput } from "../../domain/types";
import { areaLook, freeColor } from "../../components/areaLook";
import { Button, ErrorText, Field, inputClass } from "../../components/ui";
import { MilestoneRows, type MilestoneDraft } from "./MilestoneRows";

interface Props {
  initial?: Goal;
  areas: string[];
  /** El color de cada área que ya existe. */
  colors: Record<string, AreaColor>;
  onSubmit: (input: GoalInput, color: AreaColor) => Promise<void>;
  onCancel: () => void;
}

const num = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(",", ".")));

/** Alta y edición de un objetivo. Sin cifra, el objetivo se sigue con tareas; con cifra, con hitos y apuntes. */
export function GoalForm({ initial, areas, colors, onSubmit, onCancel }: Props) {
  const year = Number(todayIso().slice(0, 4));
  const [title, setTitle] = useState(initial?.title ?? "");
  const [area, setArea] = useState(initial?.area ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [startDate, setStartDate] = useState(initial?.startDate ?? `${year}-01-01`);
  const [deadline, setDeadline] = useState(initial?.deadline ?? `${year}-12-31`);
  const [measured, setMeasured] = useState(initial ? initial.metric !== null : true);
  const [unit, setUnit] = useState(initial?.metric?.unit ?? "");
  const [start, setStart] = useState(initial?.metric ? String(initial.metric.startValue) : "0");
  const [target, setTarget] = useState(initial?.metric ? String(initial.metric.targetValue) : "");
  const [milestones, setMilestones] = useState<MilestoneDraft[]>(
    initial?.milestones.map((m) => ({ dueDate: m.dueDate, value: String(m.targetValue) })) ?? [],
  );
  // Sin elegir, el color es el del área escrita (si ya existe) o uno libre para un área nueva.
  const [pickedColor, setPickedColor] = useState<AreaColor | null>(null);
  const color = pickedColor ?? colors[area.trim()] ?? freeColor(colors);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /** Un hito al cierre de cada trimestre dentro del plazo, repartiendo el recorrido a partes iguales. */
  function fillQuarters() {
    const s = num(start);
    const t = num(target);
    if (Number.isNaN(s) || Number.isNaN(t)) {
      setError("Pon primero el punto de partida y la meta");
      return;
    }
    const ends = [year, year + 1].flatMap(quarterEnds).filter((d) => d > startDate && d < deadline);
    const steps = ends.length + 1;
    setMilestones(ends.map((dueDate, i) => ({ dueDate, value: String(Math.round((s + ((t - s) * (i + 1)) / steps) * 10) / 10) })));
    setError(null);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit({
        title,
        area,
        description,
        startDate,
        deadline,
        metric: measured ? { unit: unit.trim(), startValue: num(start), targetValue: num(target) } : null,
        milestones: measured ? milestones.map((m) => ({ dueDate: m.dueDate, targetValue: num(m.value) })) : [],
      }, color);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Objetivo">
        <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="10 negocios pagando Taracia" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Área" hint="Agrupa los objetivos en la pantalla del año">
          <input className={inputClass} list="areas" value={area} onChange={(e) => { setArea(e.target.value); setPickedColor(null); }} placeholder="Negocio, Dinero, Salud…" required />
          <datalist id="areas">
            {areas.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Desde">
            <input className={inputClass} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </Field>
          <Field label="Plazo">
            <input className={inputClass} type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
          </Field>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span id="area-color" className="text-[0.8125rem] font-bold text-[var(--ink-2)]">
          Color del área
        </span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="area-color">
          {AREA_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={c === color}
              aria-label={c}
              title={c}
              onClick={() => setPickedColor(c)}
              className={`size-11 border-[1.5px] border-[var(--ink)] ${c === color ? "outline outline-[3px] outline-offset-2 outline-[var(--ink)]" : ""}`}
              style={{ background: areaLook(c).bg }}
            />
          ))}
        </div>
        <span className="text-xs text-[var(--ink-3)]">Lo comparten todos los objetivos de esa área</span>
      </div>
      <Field label="Por qué y cómo (opcional)">
        <textarea className={`${inputClass} min-h-20`} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>

      <fieldset className="flex flex-col gap-4 border-[1.5px] border-[var(--line-soft)] p-4">
        <legend className="px-1 text-[0.8125rem] font-bold text-[var(--ink-2)]">Cómo se mide</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          <Choice checked={measured} onChange={() => setMeasured(true)} label="Con una cifra" />
          <Choice checked={!measured} onChange={() => setMeasured(false)} label="Con tareas" />
        </div>
        {measured ? (
          <>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Partida">
                <input className={inputClass} inputMode="decimal" value={start} onChange={(e) => setStart(e.target.value)} required />
              </Field>
              <Field label="Meta">
                <input className={inputClass} inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} required />
              </Field>
              <Field label="Unidad">
                <input className={inputClass} value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="€, %, clientes" />
              </Field>
            </div>
            <MilestoneRows rows={milestones} onChange={setMilestones} onFillQuarters={fillQuarters} />
          </>
        ) : (
          <p className="text-sm text-[var(--ink-3)]">
            Avanza según las tareas que marques como hechas. Las tareas se añaden en la pantalla del objetivo.
            {initial?.metric && initial.checkIns.length > 0 && " Al guardar se borran los apuntes de la cifra."}
          </p>
        )}
      </fieldset>

      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap justify-end gap-2">
        <Button onClick={onCancel}>Cancelar</Button>
        <Button tone="ink" type="submit" disabled={busy}>
          {busy ? "Guardando…" : initial ? "Guardar cambios" : "Crear objetivo"}
        </Button>
      </div>
    </form>
  );
}

function Choice({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onChange}
      className={`min-h-11 border-[1.5px] px-4 text-sm font-bold transition-colors ${
        checked ? "border-[var(--ink)] bg-[var(--ink)] text-white" : "border-[var(--line)] bg-white text-[var(--ink)] hover:bg-[var(--line-soft)]"
      }`}
    >
      {label}
    </button>
  );
}
