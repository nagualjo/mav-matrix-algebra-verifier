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

  function sarrusSteps(input) {
    // Validate the complete matrix through the engine, including exact coefficient types.
    const determinant = matrix.determinantSarrus(input);
    const values = input.map(row => row.map(value => value instanceof Fraction ? value
      : typeof value === "bigint" ? new Fraction(value) : Fraction.parse(value)));
    const terms = [positive, negative].flatMap((group, groupIndex) => group.map(columns => {
      const positions = columns.map((column, row) => [row, column]);
      const factors = positions.map(([row, column]) => values[row][column]);
      const product = factors.reduce((a, b) => a.multiply(b), new Fraction(1n));
      return { positions, factors, product, sign: groupIndex === 0 ? 1 : -1 };
    }));
    const added = terms.slice(0, 3).reduce((sum, term) => sum.add(term.product), new Fraction());
    const subtracted = terms.slice(3).reduce((sum, term) => sum.add(term.product), new Fraction());
    return { terms, added, subtracted, determinant };
  }

  function laplaceSteps(input, row) {
    const determinant = matrix.determinantLaplace(input, row);
    const terms = indices.map(column => {
      const raw = input[row][column];
      const element = raw instanceof Fraction ? raw : typeof raw === "bigint" ? new Fraction(raw) : Fraction.parse(raw);
      const minor = matrix.minorMatrix(input, row, column);
      const minorDeterminant = matrix.minorDeterminant(input, row, column);
      const sign = new Fraction((row + column) % 2 === 0 ? 1n : -1n);
      const cofactor = matrix.cofactor(input, row, column);
      return { row, column, element, minor, minorDeterminant, sign, cofactor, product: element.multiply(cofactor) };
    });
    return { terms, determinant };
  }

  const api = Object.freeze({ cofactorDetail, sarrusSteps, laplaceSteps });
  if (node) module.exports = api;
  else root.MAV = Object.assign(root.MAV || {}, { learning: api });
}(globalThis));
