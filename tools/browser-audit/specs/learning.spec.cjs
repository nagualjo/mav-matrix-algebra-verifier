"use strict";

const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const home = "http://127.0.0.1:4173";

test("las nueve celdas muestran el origen transpuesto y permiten fijar y cerrar", async ({ page }) => {
  await page.goto(home);
  const mobile = test.info().project.name === "mobile-chromium";
  for (const kind of ["adjugate", "inverse"]) for (let row = 0; row < 3; row++) for (let column = 0; column < 3; column++) {
    const button = page.locator(`.matrix-cell[data-kind="${kind}"][data-row="${row}"][data-column="${column}"]`);
    if (mobile) await button.tap(); else await button.hover();
    await expect(page.locator("#cofactor-detail")).toBeVisible();
    await expect(page.locator("#detail-content .excluded-cell")).toHaveCount(5);
    await expect(page.locator("#detail-content .surviving-cell")).toHaveCount(4);
    await expect(page.locator("#detail-content")).toContainText(`Se eliminan la fila ${column + 1} y la columna ${row + 1}`);
    if (!mobile) await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
  }
  await page.getByRole("button", { name: "Cerrar explicación" }).click();
  await expect(page.locator("#cofactor-detail")).toBeHidden();
  await expect(page.locator('.matrix-cell[aria-pressed="true"]')).toHaveCount(0);
});

test("teclado, singularidad y edición no conservan explicaciones obsoletas", async ({ page }) => {
  await page.goto(home);
  const first = page.locator('.matrix-cell[data-kind="adjugate"]').first();
  await first.focus();
  await expect(page.locator("#cofactor-detail")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator("#cofactor-detail")).toBeHidden();
  await expect(first).toBeFocused();
  await first.click();
  await page.getByRole("button", { name: "Singular", exact: true }).click();
  await expect(page.locator("#cofactor-detail")).toBeHidden();
  await expect(page.locator('.matrix-cell[data-kind="inverse"]')).toHaveCount(0);
  await page.locator('.matrix-cell[data-kind="adjugate"]').first().click();
  await expect(page.locator("#cofactor-detail")).toBeVisible();
  await page.getByLabel("Fila 1, columna 1", { exact: true }).fill("2");
  await expect(page.locator("#cofactor-detail")).toBeHidden();
  await expect(page.locator("#explorer-empty")).toBeVisible();
});
