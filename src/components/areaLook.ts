import { AREA_COLORS, type AreaColor, type AreaColorSetting } from "../domain/types";

/** Los colores de una franja de área: fondo, texto, rayas, pista de la barra y la línea de la gráfica. */
export interface AreaLook {
  bg: string;
  fg: string;
  rule: string;
  track: string;
  /** Color de lo apuntado en la gráfica, sobre blanco: el lima y el naranja no se leen ahí. */
  chart: string;
  fill: string;
}

const ON_DARK = { fg: "#ffffff", rule: "rgba(255,255,255,0.35)", track: "rgba(255,255,255,0.25)" };
const ON_LIGHT = { fg: "var(--ink)", rule: "rgba(10,10,10,0.3)", track: "rgba(10,10,10,0.16)" };

const LOOKS: Record<AreaColor, AreaLook> = {
  azul: { bg: "var(--cobalt)", ...ON_DARK, chart: "var(--cobalt)", fill: "rgba(45,59,240,0.12)" },
  lima: { bg: "var(--volt)", ...ON_LIGHT, chart: "var(--ink)", fill: "rgba(214,255,63,0.5)" },
  naranja: { bg: "var(--hot)", ...ON_LIGHT, chart: "var(--hot-text)", fill: "rgba(255,90,38,0.16)" },
  negro: { bg: "var(--ink)", ...ON_DARK, rule: "rgba(255,255,255,0.3)", track: "rgba(255,255,255,0.2)", chart: "var(--ink)", fill: "rgba(10,10,10,0.08)" },
  rojo: { bg: "var(--red)", ...ON_DARK, chart: "var(--red)", fill: "rgba(215,38,61,0.12)" },
  verde: { bg: "var(--green)", ...ON_LIGHT, chart: "#15803d", fill: "rgba(22,163,74,0.14)" },
};

export const areaLook = (color: AreaColor): AreaLook => LOOKS[color];

/**
 * El color de cada área: el que se eligió y, si no hay, el primero de la paleta que no use otra área
 * (cuando se acaban, se repiten en orden).
 */
export function areaColors(areas: string[], settings: AreaColorSetting[]): Record<string, AreaColor> {
  const chosen = new Map(settings.map((s) => [s.area, s.color]));
  const taken = new Set(areas.map((a) => chosen.get(a)).filter(Boolean));
  const free = AREA_COLORS.filter((c) => !taken.has(c));
  let next = 0;
  return Object.fromEntries(areas.map((a) => [a, chosen.get(a) ?? (free.length ? free[next++ % free.length] : AREA_COLORS[next++ % AREA_COLORS.length])]));
}

/** El color que tocaría a un área nueva. */
export function freeColor(colors: Record<string, AreaColor>): AreaColor {
  const taken = new Set(Object.values(colors));
  return AREA_COLORS.find((c) => !taken.has(c)) ?? AREA_COLORS[0];
}
