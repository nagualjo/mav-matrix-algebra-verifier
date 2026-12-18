"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { Fraction } = require("../web/js/fraction.js");
const matrix = require("../web/js/matrix.js");
const practice = require("../web/js/practice.js");

function leibniz(a) {
  const p = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0], [1, 0, 2], [0, 2, 1]];
  return p.reduce((sum, columns, i) => {
    const term = columns.reduce((v, column, row) => v.multiply(Fraction.parse(a[row][column])), new Fraction(1n));
    return i < 3 ? sum.add(term) : sum.subtract(term);
  }, new Fraction());
}

test("seed validation and reproducibility", () => {
  for (const seed of ["", "-1", "1.5", "4294967296", "12345678901", 3, null]) {
    assert.throws(() => practice.parseSeed(seed), RangeError);
  }
  assert.equal(practice.parseSeed("4294967295"), 4294967295);
  assert.deepEqual(practice.generate("0003", "advanced", "inverse"), practice.generate("3", "advanced", "inverse"));
  assert.deepEqual(practice.session("123", "initial"), practice.session("123", "initial"));
  assert.throws(() => practice.generate("1", "unknown"), RangeError);
  assert.throws(() => practice.generate("1", "initial", "unknown"), RangeError);
});

test("1,200 generated questions have one exact answer and valid explanations", () => {
  let singular = 0;
  const positions = new Set();
  for (const level of practice.LEVELS) for (const type of practice.TYPES) for (let seed = 0; seed < 100; seed++) {
    const q = practice.generate(String(seed), level, type);
    assert.deepEqual(q, practice.generate(String(seed), level, type));
    assert.equal(new Set(q.options).size, 3);
    assert.equal(q.options.filter(option => option === q.answer).length, 1);
    positions.add(q.options.indexOf(q.answer));
    assert.equal(practice.evaluate(q, q.answer).correct, true);
    assert.equal(practice.evaluate(q, q.options.find(option => option !== q.answer)).correct, false);
    assert.ok(practice.explanation(q).length >= 3);
    const d = leibniz(q.matrix);
    if (type === "determinant") assert.equal(q.answer, d.toString());
    if (type === "sign") {
      const sign = d.numerator < 0n ? "negative" : d.numerator > 0n ? "positive" : "zero";
      assert.equal(q.answer, sign); if (sign === "zero") singular++;
    }
    if (type === "inverse") {
      assert.notEqual(d.numerator, 0n);
      assert.equal(q.answer, matrix.inverse(q.matrix)[q.target.row][q.target.column].toString());
    }
    if (type === "parameter") {
      const a = q.matrix.map(row => [...row]);
      a[q.variable.row][q.variable.column] = q.answer;
      assert.equal(leibniz(a).toString(), "0");
    }
  }
  assert.ok(singular > 30);
  assert.deepEqual([...positions].sort(), [0, 1, 2]);
});

test("typed equivalents and ambiguous diagnostics are handled without false certainty", () => {
  const q = { type: "inverse", matrix: [["1", "2", "0"], ["0", "1", "1"], ["2", "0", "1"]],
    target: { row: 0, column: 1 }, answer: "-2/5" };
  assert.equal(practice.evaluate(q, "-4/10").correct, true);
  assert.deepEqual(practice.evaluate(q, "2/5").diagnostics, ["signo", "indices"]);
  assert.ok(practice.evaluate(q, "-2").diagnostics.includes("division"));
  assert.ok(practice.evaluate(q, "2/5").diagnostics.includes("signo"));
  assert.throws(() => practice.evaluate(q, "1/0"), RangeError);
  assert.throws(() => practice.evaluate(q, "0.4"), SyntaxError);
  assert.throws(() => practice.evaluate({ type: "sign" }, "other"), RangeError);
});

test("eight-question sessions balance categories and use distinct seeds", () => {
  const questions = practice.session("7103", "intermediate");
  assert.equal(questions.length, 8);
  assert.equal(new Set(questions.map(q => q.seed)).size, 8);
  for (const type of practice.TYPES) assert.equal(questions.filter(q => q.type === type).length, 2);
});
