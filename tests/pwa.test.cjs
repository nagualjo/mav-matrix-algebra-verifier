"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../web");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));

test("PWA has a stable identity, local start URL and standalone scope", () => {
  for (const base of ["https://nagualjo.github.io/mav-matrix-algebra-verifier/", "http://localhost:4173/project/"]) {
    const origin = new URL(base).origin;
    assert.equal(new URL(manifest.id, origin).pathname, "/mav-matrix-algebra-verifier/");
    assert.equal(new URL(manifest.start_url, base).href, base + "index.html");
    assert.equal(new URL(manifest.scope, base).href, base);
  }
  assert.equal(manifest.display, "standalone");
});

test("PWA icons are local PNG files with the declared dimensions", () => {
  assert.ok(manifest.icons.some(icon => icon.purpose === "maskable"));
  for (const icon of manifest.icons) {
    assert.match(icon.src, /^\.\/icons\/[\w.-]+\.png$/);
    const data = fs.readFileSync(path.join(root, icon.src));
    assert.equal(data.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    const [width, height] = icon.sizes.split("x").map(Number);
    assert.equal(data.readUInt32BE(16), width);
    assert.equal(data.readUInt32BE(20), height);
  }
});
