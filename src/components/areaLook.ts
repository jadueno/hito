/** Los colores de una franja de área: fondo, texto, rayas, pista de la barra y la línea de la gráfica. */
export interface AreaLook {
  bg: string;
  fg: string;
  rule: string;
  track: string;
  /** Color de lo apuntado en la gráfica, sobre blanco: el volt y el naranja no se leen ahí. */
  chart: string;
  fill: string;
}

const LOOKS: AreaLook[] = [
  { bg: "var(--cobalt)", fg: "#ffffff", rule: "rgba(255,255,255,0.35)", track: "rgba(255,255,255,0.25)", chart: "var(--cobalt)", fill: "rgba(45,59,240,0.12)" },
  { bg: "var(--volt)", fg: "var(--ink)", rule: "rgba(10,10,10,0.3)", track: "rgba(10,10,10,0.15)", chart: "var(--ink)", fill: "rgba(212,245,60,0.5)" },
  { bg: "var(--hot)", fg: "var(--ink)", rule: "rgba(10,10,10,0.3)", track: "rgba(10,10,10,0.18)", chart: "var(--hot-text)", fill: "rgba(255,90,38,0.16)" },
  { bg: "var(--ink)", fg: "#ffffff", rule: "rgba(255,255,255,0.3)", track: "rgba(255,255,255,0.2)", chart: "var(--ink)", fill: "rgba(10,10,10,0.08)" },
];

/** Cada área toma un color por su orden de aparición; a partir de la quinta se repiten. */
export function areaLook(area: string, areas: string[]): AreaLook {
  const i = Math.max(0, areas.indexOf(area));
  return LOOKS[i % LOOKS.length];
}
