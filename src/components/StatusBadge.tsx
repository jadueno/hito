import type { Status } from "../domain/progress";
import { STATUS_LOOK } from "./statusLook";

/**
 * La etiqueta del estado, con los colores de la franja donde va: rellena del color del texto si va bien,
 * solo con borde si no. `bg` es el fondo sobre el que se pinta, para invertir el texto al rellenar.
 */
export function StatusBadge({ status, fg, bg }: { status: Status; fg: string; bg: string }) {
  const { text, filled, dashed } = STATUS_LOOK[status];
  return (
    <span
      className="label inline-flex shrink-0 items-center border-[1.5px] px-2 py-1 text-[0.6875rem]! leading-none"
      style={{ borderColor: fg, borderStyle: dashed ? "dashed" : "solid", background: filled ? fg : "transparent", color: filled ? bg : fg }}
    >
      {text}
    </span>
  );
}
