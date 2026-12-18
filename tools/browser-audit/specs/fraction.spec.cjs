"use strict";

const { test, expect } = require("@playwright/test");

test("las fracciones del navegador conservan precisión exacta", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173");
  const value = await page.evaluate(() => {
    const { Fraction } = globalThis.MAV;
    return Fraction.parse("9007199254740993/3").add(Fraction.parse("1/3")).toString();
  });
  expect(value).toBe("9007199254740994/3");
});
