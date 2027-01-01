import type { MigrationBuilder } from "node-pg-migrate";

/**
 * Objetivos con su plan (hitos), sus apuntes de avance y sus tareas. Las fechas son `text` "YYYY-MM-DD":
 * días del calendario, sin zona horaria que las mueva al leerlas. La cifra es opcional como bloque: o
 * están unidad, partida y meta, o no está ninguna (lo garantiza la restricción `goals_metric_complete`).
 */
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("goals", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    title: { type: "text", notNull: true },
    area: { type: "text", notNull: true },
    description: { type: "text", notNull: true, default: "" },
    start_date: { type: "text", notNull: true },
    deadline: { type: "text", notNull: true },
    metric_unit: { type: "text" },
    metric_start: { type: "double precision" },
    metric_target: { type: "double precision" },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.addConstraint("goals", "goals_deadline_after_start", { check: "deadline > start_date" });
  pgm.addConstraint("goals", "goals_metric_complete", {
    check:
      "(metric_unit is null and metric_start is null and metric_target is null) or " +
      "(metric_unit is not null and metric_start is not null and metric_target is not null and metric_start <> metric_target)",
  });

  pgm.createTable("milestones", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    goal_id: { type: "uuid", notNull: true, references: "goals", onDelete: "CASCADE" },
    due_date: { type: "text", notNull: true },
    target_value: { type: "double precision", notNull: true },
  });
  pgm.addConstraint("milestones", "milestones_one_per_day", { unique: ["goal_id", "due_date"] });

  pgm.createTable("check_ins", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    goal_id: { type: "uuid", notNull: true, references: "goals", onDelete: "CASCADE" },
    date: { type: "text", notNull: true },
    value: { type: "double precision", notNull: true },
    note: { type: "text", notNull: true, default: "" },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.createIndex("check_ins", ["goal_id", "date"]);

  pgm.createTable("tasks", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    goal_id: { type: "uuid", notNull: true, references: "goals", onDelete: "CASCADE" },
    title: { type: "text", notNull: true },
    due_date: { type: "text" },
    done: { type: "boolean", notNull: true, default: false },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.createIndex("tasks", "goal_id");
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("tasks");
  pgm.dropTable("check_ins");
  pgm.dropTable("milestones");
  pgm.dropTable("goals");
}
