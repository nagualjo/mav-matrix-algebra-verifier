"use strict";

const assert = require("node:assert/strict");
const endpoint = new URL(process.argv[2]);
assert.equal(endpoint.protocol, "ws:");
assert.ok(["127.0.0.1", "localhost"].includes(endpoint.hostname));

const expression = `(() => {
  const matrix = globalThis.MAV.matrix;
  const input = [["1", "2", "0"], ["0", "1", "1"], ["2", "0", "1"]];
  let singularCode;
  try {
    matrix.inverse([["0", "0", "0"], ["0", "0", "0"], ["0", "0", "0"]]);
  } catch (error) {
    singularCode = error.code;
  }
  return {
    origin: location.origin,
    resources: performance.getEntriesByType("resource").map(entry => entry.name),
    determinant: matrix.determinantSarrus(input).toString(),
    laplace: [0, 1, 2].map(row => matrix.determinantLaplace(input, row).toString()),
    inverseCell: matrix.inverse(input)[0][1].toString(),
    singularCode,
    displayedDeterminant: document.getElementById("determinant-value").textContent
  };
})()`;

const socket = new WebSocket(endpoint);
const timeout = setTimeout(() => {
  console.error("WebView probe timed out");
  process.exit(1);
}, 30000);

socket.addEventListener("open", () => {
  socket.send(JSON.stringify({
    id: 1,
    method: "Runtime.evaluate",
    params: { expression, returnByValue: true },
  }));
});

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id !== 1) return;
  try {
    assert.equal(message.error, undefined);
    assert.equal(message.result.exceptionDetails, undefined);
    const value = message.result.result.value;
    assert.equal(value.origin, "https://localhost");
    for (const resource of value.resources) assert.equal(new URL(resource).origin, value.origin);
    assert.ok(value.resources.some(resource => new URL(resource).pathname.endsWith("/js/matrix.js")));
    assert.equal(value.determinant, "5");
    assert.deepEqual(value.laplace, ["5", "5", "5"]);
    assert.equal(value.inverseCell, "-2/5");
    assert.equal(value.singularCode, "SINGULAR_MATRIX");
    assert.equal(value.displayedDeterminant, "5");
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
