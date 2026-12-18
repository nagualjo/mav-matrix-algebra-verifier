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
});
