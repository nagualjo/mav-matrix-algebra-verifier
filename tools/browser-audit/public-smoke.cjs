"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
process.env.PLAYWRIGHT_BROWSERS_PATH = path.resolve(__dirname, "../../.browser-tools");
const { chromium, expect } = require("@playwright/test");

async function main() {
  const address = new URL("https://nagualjo.github.io/mav-matrix-algebra-verifier/");
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const external = [];
    page.on("request", request => {
      const url = new URL(request.url());
      if (["http:", "https:"].includes(url.protocol) && url.origin !== address.origin) external.push(url.href);
    });
    const response = await page.goto(address.href, { waitUntil: "networkidle" });
    assert.equal(response.status(), 200);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await expect(page.locator("#pwa-message")).toContainText("sin conexión");
    const devtools = await context.newCDPSession(page);
    const { installabilityErrors } = await devtools.send("Page.getInstallabilityErrors");
    assert.deepEqual(installabilityErrors, []);
    await devtools.detach();
    const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
    assert.equal(scope, address.href);
    await context.setOffline(true);
    await page.goto(new URL("index.html#practica", address).href);
    await expect(page.locator("#practica")).toBeVisible();
    await page.locator("#mode-exam").click();
    await expect(page.locator("#practice-feedback")).toBeHidden();
    await page.getByRole("link", { name: "Simulacro" }).click();
    await page.locator("#simulation-start").click();
    await expect(page.locator("#simulation-progress")).toContainText("Pregunta 1 de 8");
    await page.getByRole("link", { name: "Laboratorio", exact: true }).click();
    await page.locator('.matrix-cell[data-kind="inverse"][data-row="0"][data-column="1"]').click();
    await expect(page.locator("#detail-content")).toContainText("Se eliminan la fila 2 y la columna 1");
    assert.deepEqual(external, []);
    const evidence = { url: address.href, status: response.status(), scope, installabilityErrors,
      offline: "Cached page, practice, simulation and cofactor exploration verified", externalRequests: external,
      chromium: browser.version() };
    const destination = path.resolve(__dirname, "../../docs/evidence/M18-pages-online.json");
    fs.writeFileSync(destination, JSON.stringify(evidence, null, 2) + "\n");
    console.log("GitHub Pages passed the online and offline checks.");
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
