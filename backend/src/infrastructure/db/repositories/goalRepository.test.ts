import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createTestPool, resetDatabase } from "../../../test/testPool.js";
import { createGoalRepository } from "./goalRepository.js";
import type { GoalInput } from "../../../domain/types.js";

const pool = createTestPool();
const repo = createGoalRepository(pool);

const input: GoalInput = {
  title: "Negocios pagando",
  area: "Taracia",
  description: "",
  startDate: "2027-01-01",
  deadline: "2027-12-31",
  metric: { unit: "negocios", startValue: 0, targetValue: 30 },
  milestones: [{ dueDate: "2027-03-31", targetValue: 4 }],
};

beforeEach(() => resetDatabase(pool));
afterAll(() => pool.end());

describe("goalRepository (Postgres)", () => {
  it("guarda un objetivo con sus hitos y lo devuelve igual", async () => {
    const created = await repo.create(input);
    const [listed] = await repo.list();
    expect(listed).toEqual(created);
    expect(listed.metric).toEqual({ unit: "negocios", startValue: 0, targetValue: 30 });
    expect(listed.milestones).toMatchObject([{ dueDate: "2027-03-31", targetValue: 4 }]);
  });

  it("al editar sustituye los hitos y, si se quita la cifra, borra sus apuntes", async () => {
    const goal = await repo.create(input);
    await repo.addCheckIn(goal.id, { date: "2027-02-01", value: 1, note: "" });
    const moved = await repo.update(goal.id, { ...input, milestones: [{ dueDate: "2027-06-30", targetValue: 10 }] });
    expect(moved?.milestones.map((m) => m.dueDate)).toEqual(["2027-06-30"]);
    expect(moved?.checkIns).toHaveLength(1);

    const noMetric = await repo.update(goal.id, { ...input, metric: null, milestones: [] });
    expect(noMetric?.metric).toBeNull();
    expect(noMetric?.checkIns).toEqual([]);
  });

  it("apuntes y tareas cuelgan de su objetivo y se van con él", async () => {
    const goal = await repo.create(input);
    const task = await repo.addTask(goal.id, { title: "Stripe en real", dueDate: null });
    expect((await repo.setTaskDone(task!.id, true))?.done).toBe(true);
    await repo.addCheckIn(goal.id, { date: "2027-01-15", value: 1, note: "Studio54" });

    expect(await repo.remove(goal.id)).toBe(true);
    const counts = await pool.query("select (select count(*) from tasks) as t, (select count(*) from check_ins) as c");
    expect(counts.rows[0]).toEqual({ t: "0", c: "0" });
  });

  it("un id que no existe (o no es uuid) devuelve null o false, sin lanzar", async () => {
    expect(await repo.find("no-es-uuid")).toBeNull();
    expect(await repo.update("00000000-0000-0000-0000-000000000000", input)).toBeNull();
    expect(await repo.addCheckIn("00000000-0000-0000-0000-000000000000", { date: "2027-01-01", value: 1, note: "" })).toBeNull();
    expect(await repo.removeTask("x")).toBe(false);
  });
});
