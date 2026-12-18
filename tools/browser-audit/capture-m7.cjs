"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");
process.env.PLAYWRIGHT_BROWSERS_PATH = path.resolve(__dirname, "../../.browser-tools");
const { chromium } = require("@playwright/test");

async function main() {
  const browser = await chromium.launch();
  const url = pathToFileURL(path.resolve(__dirname, "../../web/index.html")).href;
  const evidence = path.resolve(__dirname, "../../docs/evidence");
  try {
    for (const device of [
      { name: "desktop", viewport: { width: 1440, height: 900 } },
      { name: "mobile", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    ]) {
      const { name, ...options } = device;
      const context = await browser.newContext({ ...options, deviceScaleFactor: 1, locale: "es-ES", reducedMotion: "reduce", colorScheme: "dark" });
      const page = await context.newPage();
      await context.setOffline(true);
      await page.goto(url);
      await page.locator("#determinant-value").waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(evidence, "M7-" + name + ".png"), fullPage: true });
      if (name === "mobile") await page.setViewportSize({ width: 320, height: 800 });
      await page.getByLabel("Fila 1, columna 1", { exact: true }).fill("9".repeat(100) + "/" + "1" + "0".repeat(99) + "3");
      await page.getByRole("button", { name: "Calcular resultados" }).click();
      await page.locator("#editor-scroll-hint").waitFor({ state: "visible" });
      await page.locator("#determinant-scroll-hint").waitFor({ state: "visible" });
      await page.locator("#inverse-scroll-hint").waitFor({ state: "visible" });
      await page.mouse.move(0, 0);
      await page.screenshot({ path: path.join(evidence, "M7-long-" + name + ".png"), fullPage: true });
      await page.goto(url);
      await page.locator("#determinant-value").waitFor();
      if (name === "desktop") {
        await page.getByRole("button", { name: "Singular", exact: true }).click();
        await page.mouse.move(0, 0);
        await page.screenshot({ path: path.join(evidence, "M7-singular.png"), fullPage: true });
        await page.getByLabel("Fila 1, columna 1", { exact: true }).fill("1/0");
        await page.getByRole("button", { name: "Calcular resultados" }).click();
        await page.mouse.move(0, 0);
        await page.screenshot({ path: path.join(evidence, "M7-error.png"), fullPage: true });
      }
      await context.close();
    }
    console.log("Capturas M7 generadas desde file:// sin conexión. Chromium " + browser.version());
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
