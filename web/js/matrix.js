"use strict";

(function (root) {
  const commonJS = typeof module === "object" && module.exports;
  const Fraction = commonJS ? require("./fraction.js").Fraction : root.MAV && root.MAV.Fraction;
  if (!Fraction) throw new Error("Fraction debe cargarse antes del motor matricial.");

  const indices = [0, 1, 2];

  class SingularMatrixError extends Error {
    constructor() {
      super("La matriz es singular y no tiene inversa.");
      this.name = "SingularMatrixError";
      this.code = "SINGULAR_MATRIX";
    }
  }

  function coefficient(value) {
    if (value instanceof Fraction) return value;
    if (typeof value === "bigint") return new Fraction(value);
    if (typeof value === "string") return Fraction.parse(value);
    throw new TypeError("Los coeficientes deben ser Fraction, cadenas racionales o BigInt.");
  }

  function matrix3(matrix) {
    if (!Array.isArray(matrix)) throw new TypeError("La matriz debe ser un arreglo de filas.");
    if (matrix.length !== 3) throw new RangeError("La matriz debe tener tres filas.");
    return indices.map(row => {
      const values = matrix[row];
      if (!Array.isArray(values)) throw new TypeError("Cada fila debe ser un arreglo.");
      if (values.length !== 3) throw new RangeError("Cada fila debe tener tres coeficientes.");
      return indices.map(column => coefficient(values[column]));
    });
  }

  function index(value) {
    if (!Number.isInteger(value)) throw new TypeError("El índice debe ser un entero.");
    if (value < 0 || value > 2) throw new RangeError("El índice debe estar entre 0 y 2.");
  }

  function sarrus(values) {
    const [a, b, c] = values;
    return a[0].multiply(b[1]).multiply(c[2])
      .add(a[1].multiply(b[2]).multiply(c[0]))
      .add(a[2].multiply(b[0]).multiply(c[1]))
      .subtract(a[2].multiply(b[1]).multiply(c[0]))
      .subtract(a[1].multiply(b[0]).multiply(c[2]))
      .subtract(a[0].multiply(b[2]).multiply(c[1]));
  }

  function minor(values, row, column) {
    const rows = indices.filter(i => i !== row);
    const columns = indices.filter(i => i !== column);
    return rows.map(i => columns.map(j => values[i][j]));
  }

  function determinant2(values) {
    return values[0][0].multiply(values[1][1]).subtract(values[0][1].multiply(values[1][0]));
  }

  function signedCofactor(values, row, column) {
    const result = determinant2(minor(values, row, column));
    return (row + column) % 2 === 0 ? result : result.negate();
  }

  function transposeCofactors(values) {
    return indices.map(row => indices.map(column => signedCofactor(values, column, row)));
  }

  function determinantSarrus(matrix) {
    return sarrus(matrix3(matrix));
  }

  function determinantLaplace(matrix, row = 0) {
    index(row);
    const values = matrix3(matrix);
    return indices.reduce(
      (sum, column) => sum.add(values[row][column].multiply(signedCofactor(values, row, column))),
      new Fraction(),
    );
  }

  function minorMatrix(matrix, row, column) {
    index(row);
    index(column);
    return minor(matrix3(matrix), row, column);
  }

  function minorDeterminant(matrix, row, column) {
    return determinant2(minorMatrix(matrix, row, column));
  }

  function cofactor(matrix, row, column) {
    index(row);
    index(column);
    return signedCofactor(matrix3(matrix), row, column);
  }

  function adjugate(matrix) {
    return transposeCofactors(matrix3(matrix));
  }

  function inverse(matrix) {
    const values = matrix3(matrix);
    const determinant = sarrus(values);
    if (determinant.numerator === 0n) throw new SingularMatrixError();
    return transposeCofactors(values).map(row => row.map(value => value.divide(determinant)));
  }

  const api = Object.freeze({
    SingularMatrixError,
    determinantSarrus,
    determinantLaplace,
    minorMatrix,
    minorDeterminant,
    cofactor,
    adjugate,
    inverse,
  });

  if (commonJS) {
    module.exports = api;
  } else {
    root.MAV = Object.assign(root.MAV || {}, { matrix: api });
  }
}(globalThis));
