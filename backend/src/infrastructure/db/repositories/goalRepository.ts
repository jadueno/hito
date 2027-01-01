import type { Pool, PoolClient } from "pg";
import type { GoalRepository } from "../../../domain/ports.js";
import type { CheckIn, Goal, GoalInput, Milestone, Task } from "../../../domain/types.js";

interface GoalRow {
  id: string;
  title: string;
  area: string;
  description: string;
  start_date: string;
  deadline: string;
  metric_unit: string | null;
  metric_start: number | null;
  metric_target: number | null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Un id que no es uuid no existe: se responde «no encontrado» sin que Postgres lance un error de tipo. */
const validId = (id: string) => UUID.test(id);

const toCheckIn = (r: { id: string; date: string; value: number; note: string }): CheckIn => ({
  id: r.id,
  date: r.date,
  value: r.value,
  note: r.note,
});
const toTask = (r: { id: string; title: string; due_date: string | null; done: boolean }): Task => ({
  id: r.id,
  title: r.title,
  dueDate: r.due_date,
  done: r.done,
});

export function createGoalRepository(pool: Pool): GoalRepository {
  /** Los objetivos pedidos con sus hitos, apuntes y tareas, en cuatro consultas (no una por objetivo). */
  async function load(where: string, params: unknown[]): Promise<Goal[]> {
    const goals = await pool.query<GoalRow>(`select * from goals ${where} order by created_at, id`, params);
    if (goals.rows.length === 0) return [];
    const ids = goals.rows.map((g) => g.id);
    const [milestones, checkIns, tasks] = await Promise.all([
      pool.query("select * from milestones where goal_id = any($1) order by due_date", [ids]),
      pool.query("select * from check_ins where goal_id = any($1) order by date, created_at", [ids]),
      pool.query("select * from tasks where goal_id = any($1) order by created_at, id", [ids]),
    ]);
    const of = <R extends { goal_id: string }>(rows: R[], id: string) => rows.filter((r) => r.goal_id === id);
    return goals.rows.map((g) => ({
      id: g.id,
      title: g.title,
      area: g.area,
      description: g.description,
      startDate: g.start_date,
      deadline: g.deadline,
      metric:
        g.metric_unit !== null && g.metric_start !== null && g.metric_target !== null
          ? { unit: g.metric_unit, startValue: g.metric_start, targetValue: g.metric_target }
          : null,
      milestones: of(milestones.rows, g.id).map((m): Milestone => ({ id: m.id, dueDate: m.due_date, targetValue: m.target_value })),
      checkIns: of(checkIns.rows, g.id).map(toCheckIn),
      tasks: of(tasks.rows, g.id).map(toTask),
    }));
  }

  async function find(id: string): Promise<Goal | null> {
    if (!validId(id)) return null;
    return (await load("where id = $1", [id]))[0] ?? null;
  }

  async function inTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    try {
      await client.query("begin");
      const result = await work(client);
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }

  function goalColumns(input: GoalInput): unknown[] {
    return [
      input.title,
      input.area,
      input.description,
      input.startDate,
      input.deadline,
      input.metric?.unit ?? null,
      input.metric?.startValue ?? null,
      input.metric?.targetValue ?? null,
    ];
  }

  async function insertMilestones(client: PoolClient, goalId: string, input: GoalInput): Promise<void> {
    for (const m of input.milestones) {
      await client.query("insert into milestones (goal_id, due_date, target_value) values ($1, $2, $3)", [goalId, m.dueDate, m.targetValue]);
    }
  }

  return {
    list: () => load("", []),
    find,

    async create(input) {
      const id = await inTransaction(async (client) => {
        const { rows } = await client.query<{ id: string }>(
          `insert into goals (title, area, description, start_date, deadline, metric_unit, metric_start, metric_target)
           values ($1, $2, $3, $4, $5, $6, $7, $8) returning id`,
          goalColumns(input),
        );
        await insertMilestones(client, rows[0].id, input);
        return rows[0].id;
      });
      return (await find(id))!;
    },

    async update(id, input) {
      if (!validId(id)) return null;
      const updated = await inTransaction(async (client) => {
        const { rowCount } = await client.query(
          `update goals set title = $1, area = $2, description = $3, start_date = $4, deadline = $5,
             metric_unit = $6, metric_start = $7, metric_target = $8
           where id = $9`,
          [...goalColumns(input), id],
        );
        if (!rowCount) return false;
        // Sin cifra no hay apuntes que valgan: se borran con ella, igual que los hitos se sustituyen enteros.
        await client.query("delete from milestones where goal_id = $1", [id]);
        if (!input.metric) await client.query("delete from check_ins where goal_id = $1", [id]);
        await insertMilestones(client, id, input);
        return true;
      });
      return updated ? find(id) : null;
    },

    async remove(id) {
      if (!validId(id)) return false;
      return ((await pool.query("delete from goals where id = $1", [id])).rowCount ?? 0) > 0;
    },

    async addCheckIn(goalId, input) {
      if (!validId(goalId)) return null;
      const { rows } = await pool.query(
        `insert into check_ins (goal_id, date, value, note)
         select id, $2, $3, $4 from goals where id = $1 returning *`,
        [goalId, input.date, input.value, input.note],
      );
      return rows[0] ? toCheckIn(rows[0]) : null;
    },

    async removeCheckIn(id) {
      if (!validId(id)) return false;
      return ((await pool.query("delete from check_ins where id = $1", [id])).rowCount ?? 0) > 0;
    },

    async addTask(goalId, input) {
      if (!validId(goalId)) return null;
      const { rows } = await pool.query(
        `insert into tasks (goal_id, title, due_date) select id, $2, $3 from goals where id = $1 returning *`,
        [goalId, input.title, input.dueDate],
      );
      return rows[0] ? toTask(rows[0]) : null;
    },

    async setTaskDone(id, done) {
      if (!validId(id)) return null;
      const { rows } = await pool.query("update tasks set done = $2 where id = $1 returning *", [id, done]);
      return rows[0] ? toTask(rows[0]) : null;
    },

    async removeTask(id) {
      if (!validId(id)) return false;
      return ((await pool.query("delete from tasks where id = $1", [id])).rowCount ?? 0) > 0;
    },
  };
}
