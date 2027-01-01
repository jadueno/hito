import type { Pool } from "pg";
import type { AreaRepository } from "../../../domain/ports.js";
import type { AreaColorSetting } from "../../../domain/types.js";

export function createAreaRepository(pool: Pool): AreaRepository {
  return {
    async listColors() {
      const { rows } = await pool.query<AreaColorSetting>("select area, color from area_colors order by area");
      return rows;
    },

    async setColor({ area, color }) {
      const { rows } = await pool.query<AreaColorSetting>(
        "insert into area_colors (area, color) values ($1, $2) on conflict (area) do update set color = excluded.color returning area, color",
        [area, color],
      );
      return rows[0];
    },
  };
}
