"use strict";

const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const practice = require("../../../web/js/practice.js");
const home = "http://127.0.0.1:4173";

test("modo examen oculta pasos hasta verificar una fracción exacta", async ({ page }) => {
  await page.goto(home + "/#practica");
  await page.locator("#practice-seed").fill("7103");
  await page.locator("#practice-level").selectOption("advanced");
  await page.locator("#mode-exam").click();
  await expect(page.locator("#practice-options")).toBeHidden();
  await expect(page.locator("#practice-feedback")).toBeHidden();
  await expect(page.locator("#practice-feedback")).toBeEmpty();
  await page.locator("#practice-value").fill("1/0");
  await page.locator("#practice-verify").click();
  await expect(page.locator("#practice-answer-error")).toBeVisible();
  await expect(page.locator("#practice-feedback")).toBeHidden();
  const q = practice.generate("7103", "advanced", "inverse");
  const { Fraction } = require("../../../web/js/fraction.js");
  const answer = Fraction.parse(q.answer);
  await page.locator("#practice-value").fill(String(answer.numerator * 2n) + "/" + String(answer.denominator * 2n));
  await page.locator("#practice-verify").click();
  await expect(page.locator("#practice-feedback")).toContainText("Respuesta correcta");
  await expect(page.locator("#practice-feedback li")).toHaveCount(4);
  await expect(page.locator("#practice-verify")).toBeDisabled();
  await page.getByRole("link", { name: "Progreso" }).click();
  await expect(page.locator("#stats-content")).toContainText("100 %");
  await page.reload();
  await expect(page.locator("#stats-content")).toContainText("100 %");
  await page.locator("#stats-clear").click();
  await page.locator("#stats-clear-yes").click();
  await expect(page.locator("#stats-content")).toContainText("Aún no hay resultados");
});

test("simulacro revisable, puntuación exacta y registro único", async ({ page }) => {
  await page.goto(home + "/#simulacro");
  await page.locator("#simulation-seed").fill("7103");
  await page.locator("#simulation-start").click();
  const questions = practice.session("7103", "initial");
  for (let i = 0; i < 8; i++) {
    await expect(page.locator("#simulation-result")).toBeHidden();
    if (i < 7) {
      const q = questions[i];
      const value = i < 5 ? q.answer : q.options.find(option => option !== q.answer);
      await page.locator('#simulation-options input[value="' + value + '"]').check();
    }
    if (i < 7) await page.locator("#simulation-next").click();
  }
  await page.getByRole("button", { name: "Pregunta 1, respondida" }).click();
  await expect(page.locator("#simulation-progress")).toContainText("Pregunta 1 de 8");
  await page.locator("#simulation-finish").click();
  await expect(page.locator("#simulation-result")).toBeHidden();
  await page.locator("#simulation-confirm-yes").click();
  await expect(page.locator("#simulation-result")).toContainText("5,65 puntos");
  await expect(page.locator("#simulation-result")).toContainText("5 aciertos · 2 fallos · 1 omisiones");
  await expect(page.locator("#simulation-result details")).toHaveCount(8);
  await page.locator("#simulation-result summary").first().click();
  await expect(page.locator("#simulation-result details").first()).toContainText("Respuesta correcta");
  await page.getByRole("link", { name: "Progreso" }).click();
  await expect(page.locator("#stats-content")).toContainText("71 %");
});

test("las vistas son accesibles y funcionan si el almacenamiento está bloqueado", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }));
  await page.goto(home + "/#practica");
  for (const link of ["Práctica", "Simulacro", "Progreso"]) {
    await page.getByRole("link", { name: link, exact: true }).click();
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(result.violations).toEqual([]);
  }
  await expect(page.locator("#storage-notice")).toContainText("solo se conserva en memoria");
});
