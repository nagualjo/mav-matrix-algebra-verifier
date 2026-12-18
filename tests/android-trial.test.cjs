"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const script = read("web/trial.js");

function runTrial(bigInt) {
  const elements = { result: { textContent: "" }, status: { textContent: "" } };
  vm.runInNewContext(script, {
    BigInt: bigInt,
    document: { getElementById: (id) => elements[id] }
  });
  return elements;
}

test("BigInt calculates the exact result", () => {
  const { result, status } = runTrial(BigInt);
  assert.equal(result.textContent, "9007199254740994");
  assert.match(status.textContent, /BigInt/);
});

test("Missing BigInt is reported visibly", () => {
  const { result, status } = runTrial(undefined);
  assert.match(result.textContent, /BigInt no disponible/);
  assert.match(status.textContent, /no admite/);
});

test("Capacitor and the page use bundled local resources", () => {
  const config = JSON.parse(read("capacitor.config.json"));
  assert.equal(config.webDir, "web");
  assert.equal(config.server, undefined);
  const html = read("web/index.html");
  const resources = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(resources.sort(), ["js/fraction.js", "js/matrix.js", "trial.css", "trial.js"]);
  for (const resource of resources) {
    assert.ok(fs.existsSync(path.join(root, "web", resource)));
  }
  assert.doesNotMatch(script, /\b(?:fetch|XMLHttpRequest|WebSocket)\b/);
});
