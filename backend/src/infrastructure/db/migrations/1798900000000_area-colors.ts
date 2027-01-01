import type { MigrationBuilder } from "node-pg-migrate";

/**
 * El color de la franja de cada área. El área es el mismo texto que `goals.area`, sin clave ajena: un área
 * existe mientras algún objetivo la use, y un color de un área que ya no está no molesta a nadie.
 */
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("area_colors", {
    area: { type: "text", primaryKey: true },
    color: { type: "text", notNull: true },
  });
  pgm.addConstraint("area_colors", "area_colors_palette", {
    check: "color in ('azul', 'lima', 'naranja', 'negro', 'rojo', 'verde')",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("area_colors");
}
