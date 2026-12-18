"use strict";

(function (root) {
  const node = typeof module === "object" && module.exports;
  const Fraction = node ? require("./fraction.js").Fraction : root.MAV.Fraction;
  const matrix = node ? require("./matrix.js") : root.MAV.matrix;
  const positive = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const negative = [[2, 1, 0], [1, 0, 2], [0, 2, 1]];
  const indices = [0, 1, 2];

  function cofactorDetail(input, outputRow, outputColumn, kind) {
    if (kind !== "adjugate" && kind !== "inverse") throw new RangeError("Tipo de matriz desconocido.");
    // The engine validates indices before they are used as array positions.
    const row = outputColumn;
    const column = outputRow;
    const minor = matrix.minorMatrix(input, row, column);
    const minorDeterminant = matrix.minorDeterminant(input, row, column);
    const sign = new Fraction((row + column) % 2 === 0 ? 1n : -1n);
    const cofactor = matrix.cofactor(input, row, column);
    const determinant = matrix.determinantSarrus(input);
    if (kind === "inverse" && determinant.numerator === 0n) throw new matrix.SingularMatrixError();
    return { kind, outputRow, outputColumn, row, column, minor, minorDeterminant, sign, cofactor,
      determinant, value: kind === "inverse" ? cofactor.divide(determinant) : cofactor };
  }

  const api = Object.freeze({ cofactorDetail });
  if (node) module.exports = api;
  else root.MAV = Object.assign(root.MAV || {}, { learning: api });
}(globalThis));
