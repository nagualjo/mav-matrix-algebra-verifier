"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");
process.env.PLAYWRIGHT_BROWSERS_PATH = path.resolve(__dirname, "../../.browser-tools");
const { chromium } = require("@playwright/test");
const practice = require("../../web/js/practice.js");
const url = pathToFileURL(path.resolve(__dirname, "../../web/index.html")).href;
const destination = path.resolve(__dirname, "../../docs/evidence");

async function main() {
  const browser = await chromium.launch();
  try {
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: "dark", reducedMotion: "reduce" });
    await desktop.setOffline(true);
    const page = await desktop.newPage();
    await page.goto(url);
    await page.screenshot({ path: path.join(destination, "MAV-laboratory-desktop.png") });
    await page.locator('.matrix-cell[data-kind="inverse"][data-row="0"][data-column="1"]').click();
    await page.locator("#explorer").screenshot({ path: path.join(destination, "MAV-cofactor-explorer.png") });
    await page.locator("#guide-laplace").click();
    await page.locator("#laplace-row").selectOption("1");
    await page.locator("#guide-next").click();
    await page.locator("#guided").screenshot({ path: path.join(destination, "MAV-guided-laplace.png") });
    await page.goto(url + "#simulacro");
    await page.locator("#simulation-seed").fill("7103");
    await page.locator("#simulation-start").click();
    await page.locator("#simulacro").screenshot({ path: path.join(destination, "MAV-simulation-desktop.png") });
    await desktop.close();

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, colorScheme: "dark", reducedMotion: "reduce" });
    await mobile.setOffline(true);
    const phone = await mobile.newPage();
    await phone.goto(url + "#practica");
    await phone.locator("#practice-seed").fill("7103");
    await phone.locator("#practice-level").selectOption("advanced");
    await phone.locator("#practice-type").selectOption("inverse");
    await phone.locator("#practice-replay").click();
    const q = practice.generate("7103", "advanced", "inverse");
    await phone.locator('#practice-options input[value="' + q.answer + '"]').check();
    await phone.locator("#practice-verify").click();
    await phone.locator("#practica").screenshot({ path: path.join(destination, "MAV-practice-mobile.png") });
    await phone.goto(url + "#progreso");
    await phone.locator("#progreso").screenshot({ path: path.join(destination, "MAV-progress-mobile.png") });
    await mobile.close();
    console.log("Capturas locales de MAV generadas. Chromium " + browser.version());
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
