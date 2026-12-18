"use strict";

(function (root) {
  const node = typeof module === "object" && module.exports;
  const Fraction = node ? require("./fraction.js").Fraction : root.MAV.Fraction;
  const matrix = node ? require("./matrix.js") : root.MAV.matrix;
  const learning = node ? require("./learning.js") : root.MAV.learning;
  const VERSION = "1";
  const LEVELS = Object.freeze(["initial", "intermediate", "advanced"]);
  const TYPES = Object.freeze(["determinant", "sign", "inverse", "parameter"]);
  const signs = ["negative", "zero", "positive"];

  function parseSeed(seed) {
    if (typeof seed !== "string" || !/^\d{1,10}$/.test(seed)) throw new RangeError("Usa una semilla entera entre 0 y 4294967295.");
    const value = BigInt(seed);
    if (value > 4294967295n) throw new RangeError("Usa una semilla entera entre 0 y 4294967295.");
    return Number(value);
  }

  // A fixed 32-bit generator. Numbers here are structural integers only.
  function random(seed) {
    let state = parseSeed(seed);
    return {
      next() { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state; },
      below(limit) { return this.next() % limit; },
    };
  }

  function shuffle(values, rng) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = rng.below(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function sample(rng, level) {
    const limit = level === "initial" ? 3 : level === "intermediate" ? 6 : 8;
    return Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => {
      const numerator = BigInt(rng.below(limit * 2 + 1) - limit);
      const denominator = level === "advanced" ? BigInt(rng.below(5) + 1) : 1n;
      return new Fraction(numerator, denominator);
    }));
  }

  function serial(input) { return input.map(row => row.map(value => value.toString())); }
  function signOf(value) { return value.numerator < 0n ? "negative" : value.numerator > 0n ? "positive" : "zero"; }

  function numericOptions(answer, rng) {
    const one = new Fraction(1n);
    const candidates = [answer, answer.negate(), answer.add(one), answer.subtract(one), answer.add(new Fraction(2n))];
    const unique = [...new Set(candidates.map(value => value.toString()))].slice(0, 3);
    return shuffle(unique, rng);
  }

  function generate(seed, level, requestedType = "mixed") {
    const rng = random(seed);
    if (!LEVELS.includes(level)) throw new RangeError("Nivel desconocido.");
    if (requestedType !== "mixed" && !TYPES.includes(requestedType)) throw new RangeError("Tipo de ejercicio desconocido.");
    const type = requestedType === "mixed" ? TYPES[rng.below(TYPES.length)] : requestedType;
    let input;
    let determinant;
    let variable;
    const wantSingular = type === "sign" && rng.below(3) === 0;
    for (let attempt = 0; attempt < 40; attempt++) {
      input = sample(rng, level);
      if (wantSingular) input[2] = input[0].map((value, j) => value.add(input[1][j]));
      determinant = matrix.determinantSarrus(input);
      if (type === "inverse" && determinant.numerator === 0n) continue;
      if (type === "parameter") {
        const pivots = [];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
          if (matrix.cofactor(input, i, j).numerator !== 0n) pivots.push([i, j]);
        }
        if (!pivots.length) continue;
        const [row, column] = pivots[rng.below(pivots.length)];
        input[row][column] = new Fraction();
        variable = { row, column };
        determinant = matrix.determinantSarrus(input);
      }
      break;
    }
    if (!input || (type === "inverse" && determinant.numerator === 0n) || (type === "parameter" && !variable)) {
      throw new Error("No se pudo generar un ejercicio válido con esta semilla.");
    }
    let target;
    let answer;
    if (type === "sign") answer = signOf(determinant);
    else if (type === "inverse") {
      target = { row: rng.below(3), column: rng.below(3) };
      answer = matrix.inverse(input)[target.row][target.column].toString();
    } else if (type === "parameter") {
      const slope = matrix.cofactor(input, variable.row, variable.column);
      answer = determinant.negate().divide(slope).toString();
    } else answer = determinant.toString();
    const options = type === "sign" ? shuffle(signs, rng) : numericOptions(Fraction.parse(answer), rng);
    return { version: VERSION, seed: String(parseSeed(seed)), level, type, matrix: serial(input),
      target, variable, answer, options };
  }

  function evaluate(question, raw) {
    if (typeof raw !== "string") throw new TypeError("Introduce una respuesta válida.");
    const answer = question.type === "sign" ? raw : Fraction.parse(raw).toString();
    if (question.type === "sign" && !signs.includes(answer)) throw new RangeError("Selecciona un signo válido.");
    if (answer === question.answer) return { correct: true, diagnostics: [] };
    const diagnostics = [];
    if (question.type === "inverse") {
      const value = Fraction.parse(answer);
      const correct = Fraction.parse(question.answer);
      const { row, column } = question.target;
      const cofactor = matrix.cofactor(question.matrix, column, row);
      const swapped = matrix.inverse(question.matrix)[column][row];
      if (value.equals(correct.negate())) diagnostics.push("signo");
      if (value.equals(swapped)) diagnostics.push("indices");
      if (value.equals(cofactor)) diagnostics.push("division");
    }
    return { correct: false, diagnostics };
  }

  function explanation(question) {
    const determinant = matrix.determinantSarrus(question.matrix);
    if (question.type === "inverse") {
      const d = learning.cofactorDetail(question.matrix, question.target.row, question.target.column, "inverse");
      return ["La celda de origen es C(" + (d.row + 1) + ", " + (d.column + 1) + ").",
        "El menor tiene determinante " + d.minorDeterminant + " y el signo es " + d.sign + ".",
        "C = " + d.cofactor + "; det(A) = " + determinant + ".",
        "La celda solicitada vale " + d.cofactor + " / (" + determinant + ") = " + d.value + "."];
    }
    if (question.type === "parameter") {
      const slope = matrix.cofactor(question.matrix, question.variable.row, question.variable.column);
      return ["Con x = 0, det(A) = " + determinant + ".", "El coeficiente de x es " + slope + ".",
        "Resolvemos " + slope + " × x + (" + determinant + ") = 0.", "x = " + question.answer + "."];
    }
    const steps = learning.sarrusSteps(question.matrix);
    return ["La suma de las diagonales positivas es " + steps.added + ".",
      "La suma de las diagonales negativas es " + steps.subtracted + ".",
      "det(A) = " + steps.added + " − (" + steps.subtracted + ") = " + determinant + "."];
  }

  function session(seed, level) {
    const rng = random(seed);
    return Array.from({ length: 8 }, (_, index) => generate(String(rng.next()), level, TYPES[index % TYPES.length]));
  }

  const api = Object.freeze({ VERSION, LEVELS, TYPES, parseSeed, generate, evaluate, explanation, session });
  if (node) module.exports = api;
  else root.MAV = Object.assign(root.MAV || {}, { practice: api });
}(globalThis));
