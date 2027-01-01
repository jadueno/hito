import { describe, expect, it } from "vitest";
import { yearSummary } from "./yearSummary";

describe("yearSummary", () => {
  it("cuenta cada estado en orden y une el último con «y»", () => {
    expect(yearSummary(["en-camino", "por-delante", "por-detras", "en-camino", "conseguido", "por-delante"])).toBe(
      "2 por delante, 2 en camino, 1 por detrás y 1 conseguido.",
    );
  });

  it("pone en plural solo lo que cambia", () => {
    expect(yearSummary(["conseguido", "conseguido"])).toBe("2 conseguidos.");
  });

  it("se salta los estados que no hay y no dice nada si no hay objetivos", () => {
    expect(yearSummary(["sin-apuntes", "por-detras"])).toBe("1 por detrás y 1 sin apuntes.");
    expect(yearSummary([])).toBe("");
  });
});
