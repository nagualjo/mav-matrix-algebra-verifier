"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { test, expect } = require("@playwright/test");

const localFile = pathToFileURL(path.resolve(__dirname, "../../../web/index.html")).href;

test("la página local calcula exactamente sin conexión", async ({ context, page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await context.setOffline(true);
  await page.goto(localFile);
  await expect(page.locator("#result")).toHaveText("9007199254740994");
  await expect(page.locator("#status")).toContainText("BigInt");
  expect(errors).toEqual([]);
});

test("la página HTTP no solicita recursos externos", async ({ context, page }) => {
  const external = [];
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.protocol === "http:" && url.hostname === "127.0.0.1" && url.port === "4173") {
      await route.continue();
    } else {
      external.push(url.origin);
      await route.abort();
    }
  });
  await page.goto("http://127.0.0.1:4173");
  await expect(page.locator("#result")).toHaveText("9007199254740994");
  expect(external).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("la ausencia de BigInt se comunica al usuario", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "BigInt", { value: undefined, configurable: true }));
  await page.goto("http://127.0.0.1:4173");
  await expect(page.locator("#result")).toContainText("no disponible");
});
