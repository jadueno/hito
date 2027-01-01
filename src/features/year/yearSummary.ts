import type { Status } from "../../domain/progress";

const ORDER: { status: Status; one: string; many: string }[] = [
  { status: "por-delante", one: "por delante", many: "por delante" },
  { status: "en-camino", one: "en camino", many: "en camino" },
  { status: "por-detras", one: "por detrás", many: "por detrás" },
  { status: "conseguido", one: "conseguido", many: "conseguidos" },
  { status: "sin-apuntes", one: "sin apuntes", many: "sin apuntes" },
  { status: "sin-empezar", one: "sin empezar", many: "sin empezar" },
];

/** El año en una frase: «2 por delante, 4 en camino, 2 por detrás y 1 conseguido.» Solo lo que hay. */
export function yearSummary(statuses: Status[]): string {
  const parts = ORDER.map(({ status, one, many }) => {
    const n = statuses.filter((s) => s === status).length;
    return n === 0 ? null : `${n} ${n === 1 ? one : many}`;
  }).filter((p): p is string => p !== null);
  if (parts.length === 0) return "";
  const last = parts.pop()!;
  return `${parts.length ? `${parts.join(", ")} y ${last}` : last}.`;
}
