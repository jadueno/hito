import { expect, test } from "@playwright/test";
import { E2E_PASSWORD, E2E_USER } from "../playwright.config.ts";

test("entra, crea un objetivo con hitos, apunta avance y tacha una tarea", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Usuario").fill(E2E_USER);
  await page.getByLabel("Contraseña").fill("mal");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("alert")).toHaveText("Usuario o contraseña incorrectos");
  await page.getByLabel("Contraseña").fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.getByRole("button", { name: "Crear el primero" }).click();
  const dialog = page.getByRole("dialog", { name: "Nuevo objetivo" });
  const year = new Date().getFullYear();
  await dialog.getByLabel("Objetivo").fill("Clientes de prueba");
  await dialog.getByLabel(/^Área/).fill("Negocio");
  await dialog.getByLabel("Desde").fill(`${year}-01-01`);
  await dialog.getByLabel("Plazo").fill(`${year}-12-31`);
  await dialog.getByLabel("Meta").fill("12");
  await dialog.getByLabel("Unidad").fill("clientes");
  await dialog.getByRole("button", { name: "Uno por trimestre" }).click();
  await dialog.getByRole("button", { name: "Crear objetivo" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Clientes de prueba" })).toBeVisible();
  await expect(page.getByText("Sin apuntes")).toBeVisible();

  await page.getByLabel("Cifra (clientes)").fill("12");
  await page.getByLabel("Nota (opcional)").fill("Todos de golpe");
  await page.getByRole("button", { name: "Apuntar" }).click();
  await expect(page.getByText("Conseguido", { exact: true })).toBeVisible();
  await expect(page.getByText("Todos de golpe")).toBeVisible();

  await page.getByLabel("Nueva tarea").fill("Llamar a tres estudios");
  await page.getByRole("button", { name: "Añadir" }).click();
  await page.getByRole("checkbox", { name: "Llamar a tres estudios" }).check();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Llamar a tres estudios" })).toBeChecked();

  await page.getByRole("button", { name: "← Todos los objetivos" }).click();
  await expect(page.getByRole("heading", { name: "Negocio" })).toBeVisible();
  await expect(page.getByRole("row", { name: /Clientes de prueba/ })).toContainText("3 clientes");
});
