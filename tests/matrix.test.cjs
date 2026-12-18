"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { Fraction } = require("../web/js/fraction.js");
const matrix = require("../web/js/matrix.js");
const cases = require("./fixtures/matrix-cases.json");

const canonical = values => JSON.parse(JSON.stringify(values));
const identity = value => Array.from({ length: 3 }, (_, i) =>
  Array.from({ length: 3 }, (_, j) => i === j ? value : new Fraction()));
const multiply = (left, right) => left.map(row =>
  right[0].map((_, column) => row.reduce(
    (sum, value, k) => sum.add(value.multiply(right[k][column])), new Fraction())));
const fractions = values => values.map(row => row.map(value => Fraction.parse(value)));

for (const entry of cases) {
  test("shared oracle: " + entry.name, () => {
    const input = structuredClone(entry.matrix);
    const original = structuredClone(input);
    assert.equal(matrix.determinantSarrus(input).toString(), entry.determinant);
    for (let row = 0; row < 3; row++) {
      assert.equal(matrix.determinantLaplace(input, row).toString(), entry.determinant);
      for (let column = 0; column < 3; column++) {
        assert.deepEqual(canonical(matrix.minorMatrix(input, row, column)), entry.minors[row][column]);
        assert.equal(matrix.minorDeterminant(input, row, column).toString(), entry.minorDeterminants[row][column]);
        assert.equal(matrix.cofactor(input, row, column).toString(), entry.cofactors[row][column]);
      }
    }
    const adj = matrix.adjugate(input);
    assert.deepEqual(canonical(adj), entry.adjugate);
    const values = fractions(input);
    const determinant = Fraction.parse(entry.determinant);
    assert.deepEqual(canonical(multiply(values, adj)), canonical(identity(determinant)));
    assert.deepEqual(canonical(multiply(adj, values)), canonical(identity(determinant)));
    if (entry.inverse === null) {
      assert.throws(() => matrix.inverse(input), error =>
        error instanceof matrix.SingularMatrixError && error.code === "SINGULAR_MATRIX");
    } else {
      const inv = matrix.inverse(input);
      assert.deepEqual(canonical(inv), entry.inverse);
      assert.deepEqual(canonical(multiply(values, inv)), canonical(identity(new Fraction(1n))));
      assert.deepEqual(canonical(multiply(inv, values)), canonical(identity(new Fraction(1n))));
    }
    assert.deepEqual(input, original);
  });
}

test("accepts exact coefficient types and rejects Number or invalid shapes", () => {
  const valid = [[new Fraction(1n), 0n, "0"], ["0", "1", 0n], [0n, "0", "1"]];
  assert.equal(matrix.determinantSarrus(valid).toString(), "1");
  for (const value of [0, 1, 0.5, NaN, Infinity, true, null, undefined, {}]) {
    const invalid = [["1", "0", "0"], ["0", value, "0"], ["0", "0", "1"]];
    assert.throws(() => matrix.determinantSarrus(invalid), TypeError);
  }
  for (const input of [null, "123", [null, [], []], [new Array(3), [], []], new Array(3)]) {
    assert.throws(() => matrix.determinantSarrus(input), TypeError);
  }
  for (const input of [[], [["1"]], [["1"], ["2"], ["3"]], Array(4).fill(["1", "0", "0"])]) {
    assert.throws(() => matrix.determinantSarrus(input), RangeError);
  }
  assert.throws(() => matrix.determinantSarrus([["1/0", "0", "0"], ["0", "1", "0"], ["0", "0", "1"]]), RangeError);
  assert.throws(() => matrix.determinantSarrus([["1.5", "0", "0"], ["0", "1", "0"], ["0", "0", "1"]]), SyntaxError);
});

test("rejects invalid structural indices", () => {
  const input = cases[0].matrix;
  for (const value of [-1, 3, 100]) {
    assert.throws(() => matrix.determinantLaplace(input, value), RangeError);
    for (const operation of [matrix.minorMatrix, matrix.minorDeterminant, matrix.cofactor]) {
      assert.throws(() => operation(input, value, 0), RangeError);
      assert.throws(() => operation(input, 0, value), RangeError);
    }
  }
  for (const value of ["0", 0n, true, null, 0.5, NaN, Infinity]) {
    assert.throws(() => matrix.determinantLaplace(input, value), TypeError);
    assert.throws(() => matrix.cofactor(input, 0, value), TypeError);
  }
});

test("seeded rational matrices agree with the independent Leibniz expansion", () => {
  let seed = 7103n;
  const next = () => (seed = seed * 48271n % 2147483647n);
  const permutations = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0], [1, 0, 2], [0, 2, 1]];
  for (let sample = 0; sample < 150; sample++) {
    const values = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () =>
      new Fraction(next() % 19n - 9n, next() % 7n + 1n)));
    const expected = permutations.reduce((sum, permutation, index) => {
      const product = permutation.reduce((term, column, row) => term.multiply(values[row][column]), new Fraction(1n));
      return index < 3 ? sum.add(product) : sum.subtract(product);
    }, new Fraction());
    assert.ok(matrix.determinantSarrus(values).equals(expected));
    for (let row = 0; row < 3; row++) assert.ok(matrix.determinantLaplace(values, row).equals(expected));
  }
});
