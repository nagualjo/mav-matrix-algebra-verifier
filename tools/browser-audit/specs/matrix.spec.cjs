"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { test, expect } = require("@playwright/test");
const cases = require("../../../tests/fixtures/matrix-cases.json");

const localFile = pathToFileURL(path.resolve(__dirname, "../../../web/index.html")).href;

async function evaluateCases(page) {
  return page.evaluate(entries => {
    const matrix = globalThis.MAV.matrix;
    const canonical = value => JSON.parse(JSON.stringify(value));
    return entries.map(entry => {
      const input = entry.matrix;
      const minors = [];
      const minorDeterminants = [];
      const cofactors = [];
      for (let row = 0; row < 3; row++) {
        minors[row] = [];
        minorDeterminants[row] = [];
        cofactors[row] = [];
        for (let column = 0; column < 3; column++) {
          minors[row].push(canonical(matrix.minorMatrix(input, row, column)));
          minorDeterminants[row].push(matrix.minorDeterminant(input, row, column).toString());
          cofactors[row].push(matrix.cofactor(input, row, column).toString());
        }
      }
      let inverse;
      try {
        inverse = canonical(matrix.inverse(input));
      } catch (error) {
        if (!(error instanceof matrix.SingularMatrixError)) throw error;
        inverse = error.code;
      }
      return {
        name: entry.name,
        determinant: matrix.determinantSarrus(input).toString(),
        laplace: [0, 1, 2].map(row => matrix.determinantLaplace(input, row).toString()),
        minors, minorDeterminants, cofactors,
        adjugate: canonical(matrix.adjugate(input)),
        inverse,
      };
    });
  }, cases);
}

const expected = cases.map(entry => ({
  name: entry.name,
  determinant: entry.determinant,
  laplace: Array(3).fill(entry.determinant),
  minors: entry.minors,
  minorDeterminants: entry.minorDeterminants,
  cofactors: entry.cofactors,
  adjugate: entry.adjugate,
  inverse: entry.inverse === null ? "SINGULAR_MATRIX" : entry.inverse,
}));

test("el motor matricial coincide con el oráculo al abrir file:// sin red", async ({ context, page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await context.setOffline(true);
  await page.goto(localFile);
  expect(await evaluateCases(page)).toEqual(expected);
  expect(errors).toEqual([]);
});

test("el motor matricial carga con recursos locales por HTTP", async ({ context, page }) => {
  const external = [];
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.protocol === "http:" && url.hostname === "127.0.0.1" && url.port === "4173") {
      await route.continue();
    } else {
      external.push(url.origin);
      await route.abort();
    }
  });
  await page.goto("http://127.0.0.1:4173");
  expect(await evaluateCases(page)).toEqual(expected);
  expect(external).toEqual([]);
});
