import type { AreaRepository } from "../domain/ports.js";
import { parseAreaColor } from "../domain/rules.js";
import type { AreaColorSetting } from "../domain/types.js";

/** Casos de uso de los colores de las áreas. */
export function createAreaService(repo: AreaRepository) {
  return {
    listColors: (): Promise<AreaColorSetting[]> => repo.listColors(),
    setColor: (area: unknown, raw: unknown): Promise<AreaColorSetting> => repo.setColor(parseAreaColor(area, raw)),
  };
}

export type AreaService = ReturnType<typeof createAreaService>;
