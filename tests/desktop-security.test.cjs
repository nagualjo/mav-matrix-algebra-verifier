"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { resolveWebResource, isAppAddress } = require("../desktop/security.cjs");

const root = path.resolve("web");

test("resolves only bundled web resources", () => {
  assert.equal(resolveWebResource(root, "mav://app/index.html"), path.join(root, "index.html"));
  assert.equal(resolveWebResource(root, "mav://app/"), path.join(root, "index.html"));
  assert.equal(resolveWebResource(root, "mav://app/js/main.js?v=1"), path.join(root, "js", "main.js"));
});

test("rejects external addresses and path traversal", () => {
  for (const address of [
    "https://example.com/", "file:///etc/passwd", "mav://other/index.html",
    "mav://app/../secret", "mav://app/%2e%2e%2fsecret", "mav://app/%5c..%5csecret",
    "mav://app/C%3A/secret", "mav://app/%00", "mav://app/%zz",
  ]) {
    assert.equal(resolveWebResource(root, address), null, address);
    assert.equal(isAppAddress(address), false, address);
  }
});
