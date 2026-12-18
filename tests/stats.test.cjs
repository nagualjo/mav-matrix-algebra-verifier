"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const stats = require("../web/js/stats.js");

function memory(initial = null) {
  let value = initial;
  return { getItem() { return value; }, setItem(_key, next) { value = next; }, removeItem() { value = null; } };
}
function record(id, correct, category = "inverse") {
  return { id, correct, category, level: "initial", source: "practice", time: 1700000000000 };
}

test("score uses exact integer hundredths including omissions and negative totals", () => {
  assert.equal(stats.score(8, 0, 0), 1000);
  assert.equal(stats.score(0, 8, 0), -240);
  assert.equal(stats.score(3, 2, 3), 315);
  assert.throws(() => stats.score(-1, 0, 0), RangeError);
  assert.throws(() => stats.score(0.5, 0, 0), RangeError);
});

test("persists, deduplicates, summarizes and clears only its own key", () => {
  const storage = memory();
  const store = stats.createStore(() => storage);
  store.add([record("a", true), record("b", false), record("c", null, "sign"), record("a", true)]);
  const reloaded = stats.createStore(() => storage);
  assert.equal(reloaded.list().length, 3);
  const summary = stats.summarize(reloaded.list());
  assert.equal(summary.correct, 1); assert.equal(summary.answered, 2);
  assert.equal(summary.omitted, 1); assert.equal(summary.percent, 50);
  assert.deepEqual(summary.categories.sign, { correct: 0, answered: 0, omitted: 1 });
  assert.equal(stats.summarize([]).percent, null);
  reloaded.clear(); assert.equal(stats.createStore(() => storage).list().length, 0);
});

test("corrupt, incompatible and unavailable storage degrade without overwriting", () => {
  for (const raw of ["not json", '{"version":2,"records":[]}', '{"version":1,"records":[{}]}']) {
    const storage = memory(raw);
    const store = stats.createStore(() => storage);
    assert.equal(store.persistent, false);
    store.add([record("a", true)]);
    assert.equal(storage.getItem(), raw);
    store.clear(); assert.equal(store.persistent, true);
  }
  const blocked = stats.createStore(() => { throw new Error("blocked"); });
  blocked.add([record("a", true)]);
  assert.equal(blocked.persistent, false); assert.equal(blocked.list().length, 1);
  assert.throws(() => blocked.add([{ ...record("b", true), time: 8640000000000001 }]), TypeError);
});
