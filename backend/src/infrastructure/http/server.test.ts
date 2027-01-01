import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { createAreaService } from "../../application/areas.js";
import { createGoalService } from "../../application/goals.js";
import { createTestPool, resetDatabase } from "../../test/testPool.js";
import { createAreaRepository } from "../db/repositories/areaRepository.js";
import { createGoalRepository } from "../db/repositories/goalRepository.js";
import { hashPassword } from "./passwordHash.js";
import { buildServer } from "./server.js";

const pool = createTestPool();
let app: FastifyInstance;
let auth: { authorization: string };

const goal = {
  title: "Fondo de emergencia",
  area: "Dinero",
  description: "",
  startDate: "2027-01-01",
  deadline: "2027-12-31",
  metric: { unit: "%", startValue: 8, targetValue: 100 },
  milestones: [],
};

beforeAll(async () => {
  app = await buildServer({ goals: createGoalService(createGoalRepository(pool)), areas: createAreaService(createAreaRepository(pool)) }, {
    logger: false,
    rateLimits: false,
    auth: { username: "juan", passwordHash: hashPassword("una-contraseña-larga"), sessionSecret: "s".repeat(32) },
  });
  const login = await app.inject({ method: "POST", url: "/login", payload: { username: "juan", password: "una-contraseña-larga" } });
  auth = { authorization: `Bearer ${login.json().token}` };
});
beforeEach(() => resetDatabase(pool));
afterAll(async () => {
  await app.close();
  await pool.end();
});

describe("login", () => {
  it("sin sesión solo responden /health y /login", async () => {
    expect((await app.inject({ url: "/health" })).statusCode).toBe(200);
    expect((await app.inject({ url: "/goals" })).statusCode).toBe(401);
    expect((await app.inject({ url: "/goals", headers: { authorization: "Bearer inventado" } })).statusCode).toBe(401);
  });

  it("usuario o contraseña equivocados dan el mismo error", async () => {
    const wrongUser = await app.inject({ method: "POST", url: "/login", payload: { username: "otro", password: "una-contraseña-larga" } });
    const wrongPassword = await app.inject({ method: "POST", url: "/login", payload: { username: "juan", password: "mal" } });
    expect(wrongUser.statusCode).toBe(401);
    expect(wrongPassword.json()).toEqual(wrongUser.json());
  });

  it("el usuario vale con mayúscula o espacios, como lo escribe el móvil", async () => {
    const res = await app.inject({ method: "POST", url: "/login", payload: { username: " Juan ", password: "una-contraseña-larga" } });
    expect(res.statusCode).toBe(200);
  });
});

describe("colores de las áreas", () => {
  it("guarda el color de un área y lo cambia", async () => {
    const put = (color: string) => app.inject({ method: "PUT", url: "/areas/Trazo", headers: auth, payload: { color } });
    expect((await put("rojo")).json()).toEqual({ area: "Trazo", color: "rojo" });
    await put("verde");
    expect((await app.inject({ url: "/areas", headers: auth })).json()).toEqual([{ area: "Trazo", color: "verde" }]);
  });

  it("rechaza un color fuera de la paleta", async () => {
    const res = await app.inject({ method: "PUT", url: "/areas/Trazo", headers: auth, payload: { color: "#ff0000" } });
    expect(res.statusCode).toBe(400);
  });

  it("sin sesión no deja verlos ni cambiarlos", async () => {
    expect((await app.inject({ url: "/areas" })).statusCode).toBe(401);
    expect((await app.inject({ method: "PUT", url: "/areas/Trazo", payload: { color: "rojo" } })).statusCode).toBe(401);
  });
});

describe("objetivos", () => {
  it("crea, apunta avance, edita y borra", async () => {
    const created = await app.inject({ method: "POST", url: "/goals", headers: auth, payload: goal });
    expect(created.statusCode).toBe(201);
    const id = created.json().id;

    const checkIn = await app.inject({ method: "POST", url: `/goals/${id}/check-ins`, headers: auth, payload: { date: "2027-02-01", value: 15 } });
    expect(checkIn.statusCode).toBe(201);

    const edited = await app.inject({ method: "PUT", url: `/goals/${id}`, headers: auth, payload: { ...goal, title: "Fondo al 100 %" } });
    expect(edited.json()).toMatchObject({ title: "Fondo al 100 %", checkIns: [{ value: 15 }] });

    expect((await app.inject({ method: "DELETE", url: `/goals/${id}`, headers: auth })).statusCode).toBe(204);
    expect((await app.inject({ url: "/goals", headers: auth })).json()).toEqual([]);
  });

  it("los datos que no valen dan 400 con el motivo, y lo que no existe 404", async () => {
    const bad = await app.inject({ method: "POST", url: "/goals", headers: auth, payload: { ...goal, title: "" } });
    expect(bad.statusCode).toBe(400);
    expect(bad.json().error).toBe("El título no puede estar vacío");

    const missing = await app.inject({ method: "PUT", url: "/goals/00000000-0000-0000-0000-000000000000", headers: auth, payload: goal });
    expect(missing.statusCode).toBe(404);
  });

  it("un objetivo sin cifra no admite apuntes, pero sí tareas que se marcan", async () => {
    const { id } = (await app.inject({ method: "POST", url: "/goals", headers: auth, payload: { ...goal, metric: null } })).json();
    const checkIn = await app.inject({ method: "POST", url: `/goals/${id}/check-ins`, headers: auth, payload: { date: "2027-02-01", value: 1 } });
    expect(checkIn.statusCode).toBe(400);

    const task = (await app.inject({ method: "POST", url: `/goals/${id}/tasks`, headers: auth, payload: { title: "Un día sin proyectos" } })).json();
    const done = await app.inject({ method: "PUT", url: `/tasks/${task.id}`, headers: auth, payload: { done: true } });
    expect(done.json()).toMatchObject({ done: true });
  });
});
