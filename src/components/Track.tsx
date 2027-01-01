/**
 * El avance como barra fina del color del texto de la franja, con una raya donde debería ir hoy según el
 * plan. Todo en fracciones de 0 a 1 del recorrido.
 */
export function Track({ done, expected, color, track, label }: { done: number; expected: number | null; color: string; track: string; label: string }) {
  return (
    <div className="relative py-[5px]">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(done * 100)}
        className="relative h-1.5"
        style={{ background: track }}
      >
        <div className="absolute inset-y-0 left-0" style={{ width: `${done * 100}%`, background: color }} />
      </div>
      {expected !== null && (
        <span className="absolute top-0 h-4 w-0.5 -translate-x-1/2" style={{ left: `${expected * 100}%`, background: color }} aria-hidden="true" />
      )}
    </div>
  );
}
