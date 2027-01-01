import { describe, expect, it } from "vitest";
import { formatShortDate, todayIso } from "./dates";
import { formatValue } from "./format";
import {
  currentValue,
  expectedValue,
  nextMilestone,
  progress,
  projectedValue,
  quarterReview,
  status,
  yearProgress,
} from "./progress";
import type { Goal } from "./types";

function goal(overrides: Partial<Goal> = {}): Goal {
  return {
    id: "g1",
    title: "Negocios pagando",
    area: "Taracia",
    description: "",
    startDate: "2027-01-01",
    deadline: "2027-12-31",
    metric: { unit: "negocios", startValue: 0, targetValue: 30 },
    milestones: [
      { id: "m1", dueDate: "2027-03-31", targetValue: 4 },
      { id: "m2", dueDate: "2027-06-30", targetValue: 10 },
    ],
    checkIns: [],
    tasks: [],
    ...overrides,
  };
}

const checkIn = (date: string, value: number) => ({ id: date, date, value, note: "" });

describe("plan", () => {
  it("va en línea recta de hito a hito y acaba en la meta", () => {
    const g = goal();
    expect(expectedValue(g, "2027-01-01")).toBe(0);
    expect(expectedValue(g, "2027-03-31")).toBe(4);
    expect(expectedValue(g, "2027-05-15")).toBeCloseTo(4 + 6 * (45 / 91));
    expect(expectedValue(g, "2027-12-31")).toBe(30);
    expect(expectedValue(g, "2028-02-01")).toBe(30);
  });

  it("el siguiente hito desde hoy, y la meta cuando ya no quedan", () => {
    expect(nextMilestone(goal(), "2027-01-10")).toEqual({ date: "2027-03-31", value: 4 });
    expect(nextMilestone(goal(), "2027-07-01")).toEqual({ date: "2027-12-31", value: 30 });
  });
});

describe("estado", () => {
  it("sin apuntes lo dice, en vez de dar por hecho que va por detrás", () => {
    expect(status(goal(), "2027-02-01")).toBe("sin-apuntes");
  });

  it("compara lo apuntado con el plan, con un margen del 5 % del recorrido", () => {
    // El 31 de marzo el plan dice 4 negocios (13 % del recorrido).
    expect(status(goal({ checkIns: [checkIn("2027-03-31", 4)] }), "2027-03-31")).toBe("en-camino");
    expect(status(goal({ checkIns: [checkIn("2027-03-31", 6)] }), "2027-03-31")).toBe("por-delante");
    expect(status(goal({ checkIns: [checkIn("2027-03-31", 2)] }), "2027-03-31")).toBe("por-detras");
    expect(status(goal({ checkIns: [checkIn("2027-11-01", 30)] }), "2027-11-01")).toBe("conseguido");
  });

  it("una cifra que baja (una deuda) avanza al bajar", () => {
    const debt = goal({ metric: { unit: "€", startValue: 1200, targetValue: 0 }, milestones: [], checkIns: [checkIn("2027-07-02", 600)] });
    expect(progress(debt)).toBeCloseTo(0.5);
    expect(status(debt, "2027-07-02")).toBe("en-camino");
  });

  it("sin cifra avanza con las tareas, y se compara con las que tenían fecha", () => {
    const tasks = [
      { id: "t1", title: "Papeles", dueDate: "2027-01-31", done: true },
      { id: "t2", title: "Stripe real", dueDate: "2027-02-28", done: false },
    ];
    const g = goal({ metric: null, milestones: [], tasks });
    expect(progress(g)).toBe(0.5);
    expect(status(g, "2027-02-01")).toBe("en-camino");
    expect(status(g, "2027-03-01")).toBe("por-detras");
    expect(status(goal({ metric: null, milestones: [], tasks: tasks.map((t) => ({ ...t, dueDate: null })) }), "2027-06-01")).toBe("en-camino");
  });
});

describe("ritmo y revisión", () => {
  it("proyecta al plazo el ritmo que lleva desde el inicio", () => {
    const g = goal({ checkIns: [checkIn("2027-03-01", 3)] });
    expect(currentValue(g)).toBe(3);
    expect(projectedValue(g, "2027-03-01")).toBeCloseTo((3 / 59) * 364);
    expect(projectedValue(goal({ checkIns: [checkIn("2027-01-03", 1)] }), "2027-01-03")).toBeNull();
  });

  it("la revisión trimestral enseña el plan siempre y lo real solo de trimestres cerrados", () => {
    const g = goal({ checkIns: [checkIn("2027-02-10", 2), checkIn("2027-04-20", 5)] });
    const cells = quarterReview(g, 2027, "2027-05-01");
    expect(cells.map((c) => c.planned)).toEqual([4, 10, expect.closeTo(10 + 20 * (92 / 184)), 30]);
    expect(cells.map((c) => c.actual)).toEqual([2, null, null, null]);
  });

  it("qué parte del año ha pasado", () => {
    expect(yearProgress("2027-01-01")).toBe(0);
    expect(yearProgress("2027-07-02")).toBeCloseTo(182 / 365);
  });
});

describe("formato", () => {
  it("cifras y fechas en español", () => {
    expect(formatValue(1752, "€")).toBe("1.752 €");
    expect(formatValue(5000, "seguidores")).toBe("5.000 seguidores");
    expect(formatValue(12345.67, "€")).toBe("12.345,7 €");
    expect(formatValue(4, "negocios")).toBe("4 negocios");
    expect(formatValue(1, "proyectos")).toBe("1 proyecto");
    expect(formatValue(1, "conversaciones")).toBe("1 conversación");
    expect(formatValue(988.9, "seguidores", { whole: true })).toBe("989 seguidores");
    expect(formatShortDate("2027-09-30")).toBe("30 sep");
    expect(formatShortDate("2027-03-31")).toBe("31 mar");
    expect(todayIso(new Date(2027, 0, 5, 0, 30))).toBe("2027-01-05");
  });
});
