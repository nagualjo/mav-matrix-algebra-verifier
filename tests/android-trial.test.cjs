"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { Fraction } = require("../web/js/fraction.js");
const matrix = require("../web/js/matrix.js");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("la aritmética local conserva enteros grandes y fracciones", () => {
  assert.equal(Fraction.parse("9007199254740993").add(Fraction.parse("1")).toString(), "9007199254740994");
  assert.equal(matrix.determinantSarrus([["1/2", "2", "0"], ["0", "1", "1"], ["2", "0", "1"]]).toString(), "9/2");
});

test("Capacitor y el laboratorio usan únicamente recursos locales", () => {
  const config = JSON.parse(read("capacitor.config.json"));
  assert.equal(config.webDir, "web");
  assert.equal(config.server, undefined);
  const html = read("web/index.html");
  const resources = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]).filter(value => !value.startsWith("#"));
  assert.deepEqual(resources.sort(), ["icons/mav.svg", "js/explorer.js", "js/fraction.js", "js/lab.js", "js/learning.js",
    "js/matrix.js", "js/practice-ui.js", "js/practice.js", "js/pwa.js", "js/stats.js", "js/view.js", "lab.css", "manifest.json"]);
  for (const resource of resources) assert.ok(fs.existsSync(path.join(root, "web", resource)));
  assert.match(html, /Content-Security-Policy/);
  for (const resource of resources.filter(value => value.endsWith(".js"))) {
    assert.doesNotMatch(read("web/" + resource), /\b(?:fetch|XMLHttpRequest|WebSocket|innerHTML)\b/);
  }
});
