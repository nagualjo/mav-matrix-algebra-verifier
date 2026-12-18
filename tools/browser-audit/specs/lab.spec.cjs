"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

const home = "http://127.0.0.1:4173";
const localFile = pathToFileURL(path.resolve(__dirname, "../../../web/index.html")).href;
const field = (page, row, column) => page.getByLabel("Fila " + row + ", columna " + column, { exact: true });

test("el laboratorio local abre sin red y muestra resultados exactos", async ({ context, page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await context.setOffline(true);
  await page.goto(localFile);
  await expect(page.getByRole("heading", { name: "Laboratorio de matrices" })).toBeVisible();
  await expect(page.locator("#determinant-value")).toHaveText("5");
  await expect(page.locator("#matrix-kind")).toHaveText("Invertible");
  await expect(page.locator("#inverse-matrix tbody tr").nth(0).locator("td").nth(1).locator(".rational"))
    .toHaveAttribute("aria-label", "-2 sobre 5");
  expect(errors).toEqual([]);
});

test("editar, validar y calcular fracciones exactas", async ({ page }) => {
  await page.goto(home);
  const first = field(page, 1, 1);
  await first.fill("1/2");
  await expect(page.locator("#result-state")).toHaveText("Por calcular");
  await expect(page.locator("#results-content")).toBeHidden();
  await page.getByRole("button", { name: "Calcular resultados" }).click();
  await expect(page.locator("#determinant-value").getByRole("math")).toHaveAttribute("aria-label", "9 sobre 2");
  await expect(page.getByRole("heading", { name: "Resultados", exact: true })).toBeFocused();
  await first.fill("1/0");
  await page.getByRole("button", { name: "Calcular resultados" }).click();
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#error-1-1")).toHaveText("El denominador no puede ser cero.");
  await first.fill("2.5");
  await expect(page.locator("#error-1-1")).toHaveText("Escribe un entero o una fracción.");
  await first.fill("-3/4");
  await expect(first).not.toHaveAttribute("aria-invalid", "true");
  await page.getByRole("button", { name: "Calcular resultados" }).click();
  await expect(page.locator("#determinant-value").getByRole("math")).toHaveAttribute("aria-label", "13 sobre 4");
});

test("ejemplos, singularidad, limpieza y restauración", async ({ page }) => {
  await page.goto(home);
  await page.getByRole("button", { name: "Singular", exact: true }).click();
  await expect(page.locator("#determinant-value")).toHaveText("0");
  await expect(page.locator("#matrix-kind")).toHaveText("Singular");
  await expect(page.getByRole("region", { name: "Matriz adjunta" })).toBeVisible();
  await expect(page.getByText("No existe inversa")).toBeVisible();
  await expect(page.getByRole("region", { name: "Matriz inversa" })).toHaveCount(0);
  await page.getByRole("button", { name: "Limpiar" }).click();
  await expect(field(page, 1, 1)).toBeFocused();
  await expect(field(page, 3, 3)).toHaveValue("");
  await page.getByRole("button", { name: "Calcular resultados" }).click();
  await expect(field(page, 1, 1)).toBeFocused();
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(9);
  await page.getByRole("button", { name: "Restaurar" }).click();
  await expect(field(page, 1, 1)).toHaveValue("1");
  await expect(page.locator("#matrix-kind")).toHaveText("Singular");
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(0);
  await page.getByRole("button", { name: "No simétrica" }).click();
  await expect(page.locator("#matrix-kind")).toHaveText("Invertible");
  await expect(page.locator("#singular-message")).toBeHidden();
});

test("navegación completa con teclado y foco visible", async ({ page }) => {
  await page.goto(home);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al laboratorio" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  for (const name of ["Laboratorio", "Práctica", "Simulacro", "Progreso"]) {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name, exact: true })).toBeFocused();
  }
  await page.keyboard.press("Tab");
  await expect(field(page, 1, 1)).toBeFocused();
  for (let i = 1; i < 9; i++) await page.keyboard.press("Tab");
  await expect(field(page, 3, 3)).toBeFocused();
  expect(await field(page, 3, 3).evaluate(element => getComputedStyle(element).outlineStyle)).not.toBe("none");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "No simétrica" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("#matrix-kind")).toHaveText("Singular");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Calcular resultados" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Resultados", exact: true })).toBeFocused();
});

test("anchura estrecha y coeficientes grandes no desbordan la página", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(home);
  await field(page, 1, 1).fill("9".repeat(90));
  await page.getByRole("button", { name: "Calcular resultados" }).click();
  await expect(page.locator("#matrix-kind")).toHaveText("Invertible");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("region", { name: "Matriz adjunta" })).toBeVisible();
});

test("axe comprueba resultados, singularidad y errores", async ({ page }) => {
  await page.goto(home);
  const scan = () => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect((await scan()).violations).toEqual([]);
  await page.getByRole("button", { name: "Singular", exact: true }).click();
  expect((await scan()).violations).toEqual([]);
  await field(page, 1, 1).fill("1/0");
  await page.getByRole("button", { name: "Calcular resultados" }).click();
  expect((await scan()).violations).toEqual([]);
});

test("sin BigInt se informa de la limitación", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "BigInt", { value: undefined, configurable: true }));
  await page.goto(home);
  await expect(page.getByRole("alert")).toContainText("BigInt");
  await expect(page.getByRole("button", { name: "Calcular resultados" })).toBeDisabled();
});

test("HTTP local no realiza solicitudes externas", async ({ context, page }) => {
  const external = [];
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin === home) await route.continue();
    else {
      external.push(url.origin);
      await route.abort();
    }
  });
  await page.goto(home);
  await expect(page.locator("#determinant-value")).toHaveText("5");
  expect(external).toEqual([]);
});

test("el texto ampliado conserva los controles y el movimiento reducido", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(home);
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(field(page, 1, 1)).toBeVisible();
  await page.getByRole("button", { name: "Singular", exact: true }).click();
  await expect(page.getByText("No existe inversa")).toBeVisible();
  const duration = await field(page, 1, 1).evaluate(element => parseFloat(getComputedStyle(element).transitionDuration));
  expect(duration).toBeLessThan(0.01);
});
