import { describe, expect, it } from "vitest";
import { isIsoDate, parseCheckInInput, parseGoalInput, parseTaskInput } from "./rules.js";

const valid = {
  title: "  10 negocios pagando  ",
  area: "Taracia",
  description: "",
  startDate: "2027-01-01",
  deadline: "2027-12-31",
  metric: { unit: "negocios", startValue: 0, targetValue: 30 },
  milestones: [
    { dueDate: "2027-06-30", targetValue: 10 },
    { dueDate: "2027-03-31", targetValue: 4 },
  ],
};

describe("parseGoalInput", () => {
  it("limpia el texto y ordena los hitos por fecha", () => {
    const goal = parseGoalInput(valid);
    expect(goal.title).toBe("10 negocios pagando");
    expect(goal.milestones.map((m) => m.dueDate)).toEqual(["2027-03-31", "2027-06-30"]);
  });

  it("acepta una meta por debajo de la partida (una deuda que baja)", () => {
    expect(parseGoalInput({ ...valid, metric: { unit: "€", startValue: 1200, targetValue: 0 }, milestones: [] }).metric?.targetValue).toBe(0);
  });

  it("un objetivo sin cifra avanza con tareas y no admite hitos", () => {
    expect(parseGoalInput({ ...valid, metric: null, milestones: [] }).metric).toBeNull();
    expect(() => parseGoalInput({ ...valid, metric: null })).toThrow("Los hitos necesitan una cifra");
  });

  it.each([
    [{ title: " " }, "El título no puede estar vacío"],
    [{ deadline: "2026-12-31" }, "El plazo tiene que ir después"],
    [{ startDate: "2027-02-30" }, "fecha válida"],
    [{ metric: { unit: "", startValue: 5, targetValue: 5 } }, "distinta del punto de partida"],
    [{ metric: { unit: "", startValue: "0", targetValue: 5 } }, "tiene que ser un número"],
    [{ milestones: [{ dueDate: "2028-01-15", targetValue: 3 }] }, "entre el inicio y el plazo"],
    [{ milestones: [{ dueDate: "2027-03-31", targetValue: 3 }, { dueDate: "2027-03-31", targetValue: 4 }] }, "dos hitos el mismo día"],
  ])("rechaza %o", (change, message) => {
    expect(() => parseGoalInput({ ...valid, ...change })).toThrow(message);
  });
});

describe("apuntes y tareas", () => {
  it("un apunte necesita fecha y cifra; la nota es opcional", () => {
    expect(parseCheckInInput({ date: "2027-02-01", value: 2 })).toEqual({ date: "2027-02-01", value: 2, note: "" });
    expect(() => parseCheckInInput({ date: "2027-02-01" })).toThrow("La cifra");
  });

  it("una tarea puede no tener fecha", () => {
    expect(parseTaskInput({ title: "Papeles con el abogado", dueDate: "" })).toEqual({ title: "Papeles con el abogado", dueDate: null });
    expect(() => parseTaskInput({ title: "" })).toThrow("La tarea no puede estar vacío");
  });
});

it("isIsoDate solo acepta días que existen", () => {
  expect(isIsoDate("2028-02-29")).toBe(true);
  expect(isIsoDate("2027-02-29")).toBe(false);
  expect(isIsoDate("2027-1-5")).toBe(false);
});
