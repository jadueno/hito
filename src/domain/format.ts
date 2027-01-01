// "always": en español, por defecto, 5000 sale sin punto; aquí se agrupan también los miles (5.000).
const NUMBER = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1, useGrouping: "always" });
const NBSP = " ";

/**
 * Una cifra con su unidad, como se lee en español: "12.345 €", "45 %", "12 negocios", "1 proyecto". Euros y
 * porcentaje van con espacio irrompible para que no se separen de la cifra al partir la línea. Con `whole`
 * se redondea a entero (para lo que se cuenta de uno en uno).
 */
export function formatValue(value: number, unit: string, { whole = false } = {}): string {
  const rounded = whole ? Math.round(value) : Math.round(value * 10) / 10;
  const number = NUMBER.format(rounded || 0);
  if (!unit) return number;
  if (unit === "€" || unit === "%" || unit.startsWith("€/")) return `${number}${NBSP}${unit}`;
  return `${number} ${rounded === 1 ? singular(unit) : unit}`;
}

/** El singular de las unidades en plural más habituales: "proyectos" → "proyecto", "conversaciones" → "conversación". */
function singular(unit: string): string {
  if (unit.endsWith("ciones")) return `${unit.slice(0, -6)}ción`;
  if (unit.endsWith("ones")) return `${unit.slice(0, -4)}ón`;
  if (unit.endsWith("s")) return unit.slice(0, -1);
  return unit;
}

export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}${NBSP}%`;
}

/** Índice de dos cifras para numerar objetivos y secciones: 01, 02… */
export function index2(n: number): string {
  return String(n).padStart(2, "0");
}

/** "12 negocios" → ["12", "negocios"]; "45 %" → ["45", "%"]: la cifra va en grande y la unidad en pequeño. */
export function splitValue(text: string): [string, string] {
  const i = text.search(/[\s\u00a0]/);
  return i === -1 ? [text, ""] : [text.slice(0, i), text.slice(i + 1)];
}
