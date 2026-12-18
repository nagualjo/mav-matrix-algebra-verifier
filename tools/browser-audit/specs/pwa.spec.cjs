"use strict";

const { test, expect } = require("@playwright/test");
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const root = path.resolve(__dirname, "../../../web");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };

test("PWA works offline, updates safely and preserves unrelated caches", async ({ page, context }) => {
  test.setTimeout(60000);
  let revision = 0;
  let failAsset = false;
  const server = http.createServer(async (req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (!pathname.startsWith("/project/")) { res.writeHead(404).end(); return; }
    const relative = pathname.slice("/project/".length) || "index.html";
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) || (failAsset && relative === "js/matrix.js")) {
      res.writeHead(503).end(); return;
    }
    try {
      let body = await fs.readFile(file);
      if (relative === "sw.js" && revision) {
        body = body.toString().replace(/const VERSION = "[^"]+";/, `const VERSION = "audit-${revision}";`);
      }
      res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}/project/`;
  try {
    await page.goto(url);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await expect(page.locator("#pwa-message")).toContainText("sin conexión");
    const devtools = await context.newCDPSession(page);
    const installability = await devtools.send("Page.getInstallabilityErrors");
    expect(installability.installabilityErrors).toEqual([]);
    await devtools.detach();
    const initial = await page.evaluate(async () => {
      await caches.open("unrelated-cache");
      return caches.keys();
    });
    expect(initial.some(key => key.startsWith("mav-static:"))).toBeTruthy();
    await context.setOffline(true);
    await page.goto(url + "index.html#practica");
    await expect(page.locator("#practica")).toBeVisible();
    await context.setOffline(false);

    revision = 1;
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    await expect(page.locator("#pwa-update")).toBeVisible();
    await Promise.all([page.waitForEvent("load"), page.locator("#pwa-update").click()]);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const updated = await page.evaluate(() => caches.keys());
    expect(updated).toContain("unrelated-cache");
    expect(updated.filter(key => key.startsWith("mav-static:"))).toHaveLength(1);
    expect(updated.some(key => key.endsWith("audit-1"))).toBeTruthy();

    revision = 2;
    failAsset = true;
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      await new Promise(resolve => {
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          worker.addEventListener("statechange", () => { if (worker.state === "redundant") resolve(); });
        }, { once: true });
        registration.update().catch(resolve);
      });
    });
    const afterFailure = await page.evaluate(() => caches.keys());
    expect(afterFailure.some(key => key.endsWith("audit-2"))).toBeFalsy();
    await context.setOffline(true);
    await page.goto(url + "index.html");
    await expect(page.locator("#determinant-value")).toBeVisible();
  } finally {
    await context.setOffline(false);
    await new Promise(resolve => server.close(resolve));
  }
});
