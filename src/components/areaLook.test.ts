import { describe, expect, it } from "vitest";
import { areaColors, freeColor } from "./areaLook";

describe("areaColors", () => {
  it("respeta el color elegido y da a las demás áreas los que quedan libres, en orden", () => {
    const colors = areaColors(["Negocio", "Dinero", "Trazo"], [{ area: "Trazo", color: "azul" }]);
    expect(colors).toEqual({ Negocio: "lima", Dinero: "naranja", Trazo: "azul" });
  });

  it("un área nueva toma el primer color que no usa nadie", () => {
    expect(freeColor({ Negocio: "azul", Dinero: "lima" })).toBe("naranja");
  });
});
