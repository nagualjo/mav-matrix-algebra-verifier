"use strict";

const assert = require("node:assert/strict");

const endpoint = new URL(process.argv[2]);
assert.equal(endpoint.protocol, "ws:");
assert.ok(["127.0.0.1", "localhost"].includes(endpoint.hostname));

const socket = new WebSocket(endpoint);
const timeout = setTimeout(() => {
  console.error("WebView probe timed out");
  process.exit(1);
}, 30000);

socket.addEventListener("open", () => {
  socket.send(JSON.stringify({
    id: 1,
    method: "Runtime.evaluate",
    params: {
      expression: "({result: document.getElementById('determinant-value').textContent, status: document.getElementById('result-state').textContent, origin: location.origin, resources: performance.getEntriesByType('resource').map(entry => entry.name)})",
      returnByValue: true
    }
  }));
});

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id !== 1) return;
  try {
    assert.equal(message.error, undefined);
    const value = message.result.result.value;
    assert.equal(value.result, "5");
    assert.equal(value.status, "Calculada");
    assert.equal(new URL(value.origin).hostname, "localhost");
    for (const resource of value.resources) {
      assert.equal(new URL(resource).hostname, "localhost");
    }
    console.log(JSON.stringify(value, null, 2));
    clearTimeout(timeout);
    socket.close();
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
    clearTimeout(timeout);
    socket.close();
  }
});

socket.addEventListener("error", () => {
  console.error("WebView connection failed");
  clearTimeout(timeout);
  process.exitCode = 1;
});
