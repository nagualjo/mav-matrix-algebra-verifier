"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { Fraction } = require("../web/js/fraction.js");
const matrix = require("../web/js/matrix.js");
const learning = require("../web/js/learning.js");

const cases = [
  [["1", "2", "0"], ["0", "1", "1"], ["2", "0", "1"]],
  [["-3/4", "1/2", "2"], ["1", "-2", "0"], ["3/5", "1", "-1"]],
  [["1", "2", "3"], ["2", "4", "6"], ["0", "1", "1"]],
  [["0", "0", "0"], ["0", "0", "0"], ["0", "0", "0"]],
];

test("every output cell maps to its transposed cofactor and exact minor", () => {
  for (const input of cases) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const detail = learning.cofactorDetail(input, i, j, "adjugate");
    assert.equal(detail.row, j); assert.equal(detail.column, i);
    assert.equal(detail.sign.toString(), (i + j) % 2 ? "-1" : "1");
    assert.equal(detail.minor.length, 2);
    const [[a, b], [c, d]] = detail.minor;
    assert.ok(a.multiply(d).subtract(b.multiply(c)).equals(detail.minorDeterminant));
    assert.ok(detail.sign.multiply(detail.minorDeterminant).equals(detail.cofactor));
    assert.ok(detail.value.equals(matrix.adjugate(input)[i][j]));
    if (detail.determinant.numerator === 0n) {
      assert.throws(() => learning.cofactorDetail(input, i, j, "inverse"), matrix.SingularMatrixError);
    } else {
      assert.ok(learning.cofactorDetail(input, i, j, "inverse").value.equals(matrix.inverse(input)[i][j]));
    }
  }
  assert.throws(() => learning.cofactorDetail(cases[0], 0, 0, "other"), RangeError);
  assert.throws(() => learning.cofactorDetail(cases[0], 3, 0, "adjugate"), RangeError);
});
