import { render, screen, within } from "@testing-library/react";
import { areaColors } from "../../components/areaLook";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Goal } from "../../domain/types";
import { YearScreen } from "./YearScreen";

const base: Goal = {
  id: "g1",
  title: "Negocios pagando",
  area: "Negocio",
  description: "",
  startDate: "2027-01-01",
  deadline: "2027-12-31",
  metric: { unit: "negocios", startValue: 0, targetValue: 30 },
  milestones: [{ id: "m1", dueDate: "2027-03-31", targetValue: 4 }],
  checkIns: [{ id: "c1", date: "2027-03-31", value: 2, note: "" }],
  tasks: [],
};
const goals: Goal[] = [
  base,
  { ...base, id: "g2", title: "Fondo de emergencia", area: "Dinero", metric: { unit: "%", startValue: 8, targetValue: 100 }, milestones: [], checkIns: [] },
  { ...base, id: "g3", title: "Objetivo de 2026", startDate: "2026-01-01", deadline: "2026-12-31" },
];

function renderYear(list: Goal[] = goals) {
  const handlers = { onYear: vi.fn(), onOpen: vi.fn(), onNew: vi.fn() };
  render(<YearScreen goals={list} areas={[...new Set(list.map((g) => g.area))]} colors={areaColors([...new Set(list.map((g) => g.area))], [])} year={2027} years={[2026, 2027]} today="2027-04-01" {...handlers} />);
  return handlers;
}

describe("YearScreen", () => {
  it("agrupa por área solo los objetivos del año y dice cómo va cada uno", () => {
    renderYear();
    expect(screen.getByRole("heading", { name: "Negocio" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dinero" })).toBeInTheDocument();
    expect(screen.queryByText("Objetivo de 2026")).not.toBeInTheDocument();
    const card = screen.getByRole("button", { name: /Negocios pagando/ });
    expect(within(card).getByText("Por detrás")).toBeInTheDocument();
    expect(within(card).getByText("Próximo: 31 dic → 30 negocios")).toBeInTheDocument();
  });

  it("resume el año en una frase con los objetivos de cada estado", () => {
    renderYear();
    expect(screen.getByText("1 por detrás y 1 sin apuntes.")).toBeInTheDocument();
  });

  it("la revisión por trimestres enseña lo real en los trimestres cerrados", () => {
    renderYear();
    const row = screen.getByRole("row", { name: /Negocios pagando/ });
    expect(within(row).getByText("2 negocios")).toBeInTheDocument();
  });

  it("abre un objetivo al tocarlo y va al año anterior", async () => {
    const { onOpen, onYear } = renderYear();
    await userEvent.click(screen.getByRole("button", { name: /Fondo de emergencia/ }));
    expect(onOpen).toHaveBeenCalledWith("g2");
    await userEvent.click(screen.getByRole("button", { name: "Año anterior" }));
    expect(onYear).toHaveBeenCalledWith(2026);
  });

  it("sin objetivos invita a crear el primero", async () => {
    const { onNew } = renderYear([]);
    await userEvent.click(screen.getByRole("button", { name: "Crear el primero" }));
    expect(onNew).toHaveBeenCalled();
  });
});
