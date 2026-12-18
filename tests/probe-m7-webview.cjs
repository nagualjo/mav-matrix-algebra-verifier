"use strict";

const assert = require("node:assert/strict");
const endpoint = new URL(process.argv[2]);
assert.equal(endpoint.protocol, "ws:");
assert.ok(["127.0.0.1", "localhost"].includes(endpoint.hostname));

const expression = `(async () => {
  const byId = id => document.getElementById(id);
  const initial = byId("determinant-value").textContent;
  const inverse = byId("inverse-matrix").querySelector('[role="math"][aria-label="-2 sobre 5"]') !== null;
  const field = byId("cell-1-1");
  field.value = "1/2";
  field.dispatchEvent(new Event("input", { bubbles: true }));
  byId("calculate").click();
  const fraction = byId("determinant-value").querySelector('[role="math"]').getAttribute("aria-label");
  byId("example-singular").click();
  const singular = byId("matrix-kind").textContent === "Singular" && !byId("singular-message").hidden;
  field.value = "1/0";
  field.dispatchEvent(new Event("input", { bubbles: true }));
  byId("calculate").click();
  const invalid = field.getAttribute("aria-invalid") === "true" && !byId("error-1-1").hidden;
  byId("example-regular").click();
  const numerator = "9".repeat(100);
  const denominator = "1" + "0".repeat(99) + "3";
  field.value = numerator + "/" + denominator;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  byId("calculate").click();
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const longValue = byId("determinant-number").querySelector('[role="math"]').getAttribute("aria-label");
  const hints = ["editor-scroll-hint", "determinant-scroll-hint", "adjugate-scroll-hint", "inverse-scroll-hint"]
    .every(id => !byId(id).hidden);
  const regions = [byId("determinant-value"), ...document.querySelectorAll("#adjugate-matrix .overflow-scroll, #inverse-matrix .overflow-scroll")];
  const scrollable = regions.length === 3 && regions.every(region => {
    region.scrollLeft = region.scrollWidth;
    const reached = region.scrollLeft > 0 && region.scrollLeft + region.clientWidth >= region.scrollWidth - 1;
    region.scrollLeft = 0;
    return reached && region.tabIndex === 0;
  });
  byId("example-regular").click();
  return {
    origin: location.origin,
    resources: performance.getEntriesByType("resource").map(entry => entry.name),
    initial, inverse, fraction, singular, invalid, longValue, hints, scrollable,
    restored: byId("determinant-value").textContent
  };
})()`;

const socket = new WebSocket(endpoint);
const timeout = setTimeout(() => { console.error("WebView probe timed out"); process.exit(1); }, 30000);
socket.addEventListener("open", () => {
  socket.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression, returnByValue: true, awaitPromise: true } }));
});
socket.addEventListener("message", event => {
  const message = JSON.parse(event.data);
  if (message.id !== 1) return;
  try {
    assert.equal(message.error, undefined);
    assert.equal(message.result.exceptionDetails, undefined);
    const value = message.result.result.value;
    assert.equal(value.origin, "https://localhost");
    for (const resource of value.resources) assert.equal(new URL(resource).origin, value.origin);
    assert.ok(value.resources.some(resource => new URL(resource).pathname.endsWith("/js/lab.js")));
    assert.equal(value.initial, "5");
    assert.equal(value.inverse, true);
    assert.equal(value.fraction, "9 sobre 2");
    assert.equal(value.singular, true);
    assert.equal(value.invalid, true);
    const numerator = BigInt("9".repeat(100));
    const denominator = BigInt("1" + "0".repeat(99) + "3");
    assert.equal(value.longValue, (numerator + 4n * denominator).toString() + " sobre " + denominator.toString());
    assert.equal(value.hints, true);
    assert.equal(value.scrollable, true);
    assert.equal(value.restored, "5");
    value.resources = value.resources.map(resource => new URL(resource).pathname);
    console.log(JSON.stringify(value, null, 2));
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    clearTimeout(timeout);
    socket.close();
  }
});
socket.addEventListener("error", () => {
  console.error("WebView connection failed");
  clearTimeout(timeout);
  process.exitCode = 1;
});
