"use strict";

const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const home = "http://127.0.0.1:4173";
const numerator = "9".repeat(100);
const denominator = "1" + "0".repeat(99) + "3";
const determinantNumerator = (BigInt(numerator) + 4n * BigInt(denominator)).toString();
const field = page => page.getByLabel("Fila 1, columna 1", { exact: true });

async function swipeLeft(page, locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  const client = await page.context().newCDPSession(page);
  const y = box.y + box.height / 2;
  const from = box.x + box.width * .8;
  const to = box.x + box.width * .2;
  try {
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from, y }] });
    for (let i = 1; i <= 8; i++) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove", touchPoints: [{ x: from + (to - from) * i / 8, y }],
      });
      await page.waitForTimeout(20);
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } finally {
    await client.detach();
  }
}

test("una fracción de cien cifras conserva el valor y se desplaza sin partirlo", async ({ page }) => {
  const mobile = test.info().project.name === "mobile-chromium";
  await page.setViewportSize({ width: mobile ? 320 : 1100, height: 800 });
  await page.goto(home);
  await field(page).fill(numerator + "/" + denominator);
  await page.getByRole("button", { name: "Calcular resultados" }).click();

  const determinant = page.getByRole("region", { name: "Valor del determinante" });
  const adjugate = page.getByRole("region", { name: "Matriz adjunta" });
  const inverse = page.getByRole("region", { name: "Matriz inversa" });
  await expect(page.locator("#editor-scroll-hint")).toBeVisible();
  await expect(field(page)).toHaveAttribute("aria-describedby", /editor-scroll-hint/);
  await expect(determinant.getByRole("math")).toHaveAttribute("aria-label", determinantNumerator + " sobre " + denominator);
  await expect(adjugate.locator("tbody tr").nth(1).locator("td").nth(1).locator(".rational"))
    .toHaveAttribute("aria-label", numerator + " sobre " + denominator);
  await expect(inverse.locator("tbody tr").nth(1).locator("td").nth(1).locator(".rational"))
    .toHaveAttribute("aria-label", numerator + " sobre " + determinantNumerator);
  for (const [region, hint] of [
    [determinant, "#determinant-scroll-hint"],
    [adjugate, "#adjugate-scroll-hint"],
    [inverse, "#inverse-scroll-hint"],
  ]) {
    await expect(page.locator(hint)).toBeVisible();
    await expect(region).toHaveAttribute("tabindex", "0");
    await expect(region).toHaveAttribute("aria-describedby", hint.slice(1));
    expect(await region.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
    const endReachable = await region.evaluate(element => {
      element.scrollLeft = element.scrollWidth;
      const reachable = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1;
      element.scrollLeft = 0;
      return reachable;
    });
    expect(endReachable).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const accessibility = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(accessibility.violations).toEqual([]);
  const numeratorBox = await determinant.locator(".numerator").evaluate(element => ({
    height: element.getBoundingClientRect().height,
    lineHeight: parseFloat(getComputedStyle(element).lineHeight),
  }));
  expect(numeratorBox.height).toBeLessThan(numeratorBox.lineHeight + 5);

  if (mobile) {
    for (const region of [determinant, adjugate, inverse]) {
      await swipeLeft(page, region);
      await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    }
  } else {
    for (const region of [determinant, adjugate, inverse]) {
      await region.focus();
      await page.keyboard.press("ArrowRight");
      await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
      await page.keyboard.press("ArrowLeft");
    }
  }

  await page.getByRole("button", { name: "No simétrica" }).click();
  await expect(page.locator("#editor-scroll-hint")).toBeHidden();
  await expect(page.locator("#determinant-scroll-hint")).toBeHidden();
  await expect(page.locator("#adjugate-scroll-hint")).toBeHidden();
  await expect(page.locator("#inverse-scroll-hint")).toBeHidden();
  await expect(determinant).not.toHaveAttribute("tabindex", "0");
  await expect(determinant).toHaveText("5");
});

test("las indicaciones se actualizan al cambiar el ancho", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(home);
  await field(page).fill("12345678901234567890");
  await page.getByRole("button", { name: "Calcular resultados" }).click();
  await expect(page.locator("#determinant-value")).toHaveText("12345678901234567894");
  await expect(page.locator("#determinant-scroll-hint")).toBeHidden();
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(page.locator("#determinant-scroll-hint")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("#determinant-scroll-hint")).toBeHidden();
});
