"use strict";

const assert = require("node:assert/strict");
const { spawn, spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const { chromium, expect } = require("@playwright/test");

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function availablePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function main() {
  if (process.platform !== "win32") throw new Error("This smoke test requires Windows.");
  const version = require("../../package.json").version;
  const executable = path.resolve(process.argv[2] || path.join(__dirname, `../../dist/windows/MAV-${version}-x64.exe`));
  if (!fs.existsSync(executable)) throw new Error("Build the portable EXE first.");

  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "mav-smoke-"));
  const port = await availablePort();
  const child = spawn(executable, [
    `--remote-debugging-port=${port}`,
    "--remote-debugging-address=127.0.0.1",
    "--host-resolver-rules=MAP * ~NOTFOUND",
    "--disable-background-networking",
  ], {
    env: { ...process.env, MAV_TEST_HIDDEN: "1", APPDATA: temporary, LOCALAPPDATA: temporary },
    windowsHide: true,
    stdio: "ignore",
  });

  let browser;
  try {
    for (let attempt = 0; attempt < 120 && !browser; attempt++) {
      if (child.exitCode !== null) throw new Error(`Portable EXE exited with ${child.exitCode}.`);
      try {
        browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`, { timeout: 1000 });
      } catch {
        await sleep(500);
      }
    }
    if (!browser) throw new Error("The portable EXE did not expose its test connection.");

    const context = browser.contexts()[0];
    let page;
    for (let attempt = 0; attempt < 30 && !page; attempt++) {
      page = context.pages().find(candidate => candidate.url().startsWith("mav://app/"));
      if (!page) await sleep(500);
    }
    if (!page) throw new Error("The packaged application page did not open.");

    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("#determinant-value")).toHaveText("5");
    await expect(page.locator("#matrix-kind")).toHaveText("Invertible");
    const fraction = await page.evaluate(() => globalThis.MAV.Fraction.parse("-6/8").toString());
    assert.equal(fraction, "-3/4");
    const matrixCheck = await page.evaluate(() => {
      const matrix = globalThis.MAV.matrix;
      const input = [["1", "2", "0"], ["0", "1", "1"], ["2", "0", "1"]];
      let singularCode;
      try {
        matrix.inverse([["0", "0", "0"], ["0", "0", "0"], ["0", "0", "0"]]);
      } catch (error) {
        singularCode = error.code;
      }
      return {
        determinant: matrix.determinantSarrus(input).toString(),
        laplace: matrix.determinantLaplace(input, 1).toString(),
        inverseCell: matrix.inverse(input)[0][1].toString(),
        singularCode,
      };
    });
    assert.deepEqual(matrixCheck, {
      determinant: "5", laplace: "5", inverseCell: "-2/5", singularCode: "SINGULAR_MATRIX",
    });
    const firstField = page.getByLabel("Fila 1, columna 1", { exact: true });
    await firstField.fill("1/2");
    await page.getByRole("button", { name: "Calcular resultados" }).click();
    await expect(page.locator("#determinant-value").getByRole("math")).toHaveAttribute("aria-label", "9 sobre 2");
    const numerator = "9".repeat(100);
    const denominator = "1" + "0".repeat(99) + "3";
    await firstField.fill(numerator + "/" + denominator);
    await page.getByRole("button", { name: "Calcular resultados" }).click();
    const expectedLong = (BigInt(numerator) + 4n * BigInt(denominator)).toString() + " sobre " + denominator;
    await expect(page.locator("#determinant-value").getByRole("math")).toHaveAttribute("aria-label", expectedLong);
    for (const hint of ["#editor-scroll-hint", "#determinant-scroll-hint", "#adjugate-scroll-hint", "#inverse-scroll-hint"]) {
      await expect(page.locator(hint)).toBeVisible();
    }
    const determinantRegion = page.getByRole("region", { name: "Valor del determinante" });
    await determinantRegion.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => determinantRegion.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    await firstField.fill("1/0");
    await page.getByRole("button", { name: "Calcular resultados" }).click();
    await expect(firstField).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#error-1-1")).toBeVisible();
    await page.getByRole("button", { name: "Singular", exact: true }).click();
    await expect(page.locator("#determinant-value")).toHaveText("0");
    await expect(page.locator("#singular-message")).toBeVisible();
    await page.getByRole("button", { name: "No simétrica" }).click();
    await expect(page.locator("#determinant-value")).toHaveText("5");
    await page.locator('.matrix-cell[data-kind="inverse"][data-row="0"][data-column="1"]').click();
    await expect(page.locator("#detail-content")).toContainText("Se eliminan la fila 2 y la columna 1");
    await expect(page.locator("#detail-content .excluded-cell")).toHaveCount(5);
    await page.locator("#guide-laplace").click();
    await page.locator("#guide-next").click();
    await expect(page.locator("#guide-progress")).toContainText("Paso 2 de 4");
    await page.getByRole("link", { name: "Práctica" }).click();
    await page.locator("#mode-exam").click();
    await expect(page.locator("#practice-feedback")).toBeHidden();
    await page.getByRole("link", { name: "Simulacro" }).click();
    await page.locator("#simulation-start").click();
    await expect(page.locator("#simulation-progress")).toContainText("Pregunta 1 de 8");
    await page.getByRole("link", { name: "Progreso" }).click();
    await expect(page.locator("#stats-content")).toBeVisible();
    assert.equal(await page.evaluate(() => typeof require), "undefined");
    assert.equal(await page.evaluate(() => window.open("https://example.invalid") === null), true);
    assert.equal(await page.evaluate(() => navigator.onLine), false);
    const externalFetchBlocked = await page.evaluate(async () => {
      try {
        await fetch("https://example.invalid/");
        return false;
      } catch {
        return true;
      }
    });
    assert.equal(externalFetchBlocked, true);
    const appAddress = page.url();
    await page.evaluate(() => { window.location.href = "https://example.invalid/"; });
    await sleep(250);
    assert.equal(page.url(), appAddress);
    if (process.env.MAV_EVIDENCE_PATH) {
      const evidence = {
        executable: path.basename(executable),
        sha256: crypto.createHash("sha256").update(fs.readFileSync(executable)).digest("hex"),
        chromium: browser.version(),
        determinant: await page.locator("#determinant-value").textContent(),
        laboratory: "fractional editing, validation, singularity and restoration",
        learning: "transposed cofactor, guided Laplace, exam mode, simulation and progress",
        longValues: "exact display and keyboard scrolling verified",
        matrix: matrixCheck,
        rendererOffline: true,
        startupNetwork: "DNS disabled and external requests blocked by the application",
        nodeIntegration: false,
        externalWindows: "denied",
        externalNavigation: "denied",
        externalFetch: "denied",
      };
      fs.writeFileSync(path.resolve(process.env.MAV_EVIDENCE_PATH), `${JSON.stringify(evidence, null, 2)}\n`);
    }
    console.log("Portable EXE passed the offline laboratory, exact result and isolation checks.");
  } finally {
    if (browser) {
      try {
        const cdp = await browser.newBrowserCDPSession();
        await cdp.send("Browser.close");
      } catch { /* The application may already have closed. */ }
    }
    for (let attempt = 0; attempt < 20 && child.exitCode === null; attempt++) await sleep(250);
    if (child.exitCode === null && child.pid) {
      spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" });
    }
    const resolved = fs.realpathSync(temporary);
    if (path.dirname(resolved) === fs.realpathSync(os.tmpdir()) && path.basename(resolved).startsWith("mav-smoke-")) {
      try { fs.rmSync(resolved, { recursive: true, force: true }); } catch { /* Windows may still hold a file. */ }
    }
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
