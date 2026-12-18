"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { Fraction } = require("../web/js/fraction.js");

test("reduces fractions and normalizes signs", () => {
  assert.equal(Fraction.parse(" -6/8 ").toString(), "-3/4");
  assert.equal(Fraction.parse("3/-4").toString(), "-3/4");
  assert.equal(Fraction.parse("-3/-4").toString(), "3/4");
  assert.equal(Fraction.parse("-0/9").toString(), "0");
  assert.equal(Fraction.parse("+12").toString(), "12");
  assert.ok(Object.isFrozen(Fraction.parse("1/2")));
});

test("performs exact arithmetic and serializes canonically", () => {
  const a = Fraction.parse("-3/4");
  const b = Fraction.parse("2/3");
  assert.equal(a.add(b).toString(), "-1/12");
  assert.equal(a.subtract(b).toString(), "-17/12");
  assert.equal(a.multiply(b).toString(), "-1/2");
  assert.equal(a.divide(b).toString(), "-9/8");
  assert.equal(a.negate().toString(), "3/4");
  assert.ok(a.equals(Fraction.parse("-6/8")));
  assert.equal(JSON.stringify({ value: a }), '{"value":"-3/4"}');
  assert.equal(Fraction.parse("9007199254740993").add(new Fraction(1n)).toString(), "9007199254740994");
});

test("rejects invalid values, denominators and division by zero", () => {
  for (const input of ["", "1.5", "1e3", "1 / 2", "1/", "1/2/3", "--1", "NaN"]) {
    assert.throws(() => Fraction.parse(input), SyntaxError);
  }
  assert.throws(() => Fraction.parse("1/0"), RangeError);
  assert.throws(() => Fraction.parse("1".repeat(257)), RangeError);
  assert.throws(() => Fraction.parse(1), TypeError);
  assert.throws(() => new Fraction(1, 2), TypeError);
  assert.throws(() => new Fraction(1n, 0n), RangeError);
  assert.throws(() => new Fraction(1n).divide(new Fraction()), RangeError);
  assert.throws(() => new Fraction(1n).add(1n), TypeError);
});

test("satisfies arithmetic identities with large rational values", () => {
  let seed = 7103n;
  const next = () => {
    seed = (seed * 48271n) % 2147483647n;
    return seed;
  };
  for (let index = 0; index < 150; index++) {
    const a = new Fraction(next() - 1000000000n, next() + 1n);
    const b = new Fraction(next() - 1000000000n, next() + 1n);
    assert.ok(a.add(b).subtract(b).equals(a));
    if (b.numerator !== 0n) assert.ok(a.multiply(b).divide(b).equals(a));
  }
});
