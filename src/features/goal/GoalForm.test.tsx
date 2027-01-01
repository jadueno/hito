import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { GoalForm } from "./GoalForm";

describe("GoalForm", () => {
  it("«Uno por trimestre» reparte el recorrido en hitos al cierre de cada trimestre", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<GoalForm areas={["Negocio"]} colors={{ Negocio: "azul" }} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText("Objetivo"), "Negocios pagando");
    await userEvent.type(screen.getByLabelText(/^Área/), "Negocio");
    await userEvent.clear(screen.getByLabelText("Desde"));
    await userEvent.type(screen.getByLabelText("Desde"), "2027-01-01");
    await userEvent.clear(screen.getByLabelText("Plazo"));
    await userEvent.type(screen.getByLabelText("Plazo"), "2027-12-31");
    await userEvent.type(screen.getByLabelText("Meta"), "40");
    await userEvent.type(screen.getByLabelText("Unidad"), "negocios");
    await userEvent.click(screen.getByRole("button", { name: "Uno por trimestre" }));
    await userEvent.click(screen.getByRole("button", { name: "Crear objetivo" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Negocios pagando",
        metric: { unit: "negocios", startValue: 0, targetValue: 40 },
        milestones: [
          { dueDate: "2027-03-31", targetValue: 10 },
          { dueDate: "2027-06-30", targetValue: 20 },
          { dueDate: "2027-09-30", targetValue: 30 },
        ],
      }),
      "azul",
    );
  });

  it("el color sigue al área escrita y se puede cambiar", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<GoalForm areas={["Negocio"]} colors={{ Negocio: "azul" }} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText("Objetivo"), "Seguidores");
    await userEvent.type(screen.getByLabelText(/^Área/), "Trazo");
    expect(screen.getByRole("radio", { name: "lima" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("radio", { name: "rojo" }));
    await userEvent.click(screen.getByRole("radio", { name: "Con tareas" }));
    await userEvent.click(screen.getByRole("button", { name: "Crear objetivo" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ area: "Trazo" }), "rojo");
  });

  it("con tareas no manda cifra ni hitos, y enseña el error de la API", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error("El área no puede estar vacío"));
    render(<GoalForm areas={[]} colors={{}} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText("Objetivo"), "Tiempo y límites");
    await userEvent.type(screen.getByLabelText(/^Área/), "Tiempo");
    await userEvent.click(screen.getByRole("radio", { name: "Con tareas" }));
    await userEvent.click(screen.getByRole("button", { name: "Crear objetivo" }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ metric: null, milestones: [] }), "azul");
    expect(await screen.findByRole("alert")).toHaveTextContent("El área no puede estar vacío");
  });
});
