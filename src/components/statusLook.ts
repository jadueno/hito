import type { Status } from "../domain/progress";

/** El texto de cada estado y si la etiqueta va rellena (lo que va bien) o solo con el borde. */
export const STATUS_LOOK: Record<Status, { text: string; filled: boolean; dashed?: boolean }> = {
  conseguido: { text: "Conseguido", filled: true },
  "por-delante": { text: "Por delante", filled: true },
  "en-camino": { text: "En camino", filled: false },
  "por-detras": { text: "Por detrás", filled: false },
  "sin-apuntes": { text: "Sin apuntes", filled: false, dashed: true },
  "sin-empezar": { text: "Sin empezar", filled: false, dashed: true },
};

export function statusText(status: Status): string {
  return STATUS_LOOK[status].text;
}
