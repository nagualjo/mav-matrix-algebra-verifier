"use strict";

(function (root) {
  const MAX_INPUT_LENGTH = 256;

  function gcd(left, right) {
    let a = left < 0n ? -left : left;
    let b = right < 0n ? -right : right;
    while (b !== 0n) [a, b] = [b, a % b];
    return a;
  }

  function requireFraction(value) {
    if (!(value instanceof Fraction)) throw new TypeError("Se requiere una Fraction.");
    return value;
  }

  class Fraction {
    constructor(numerator = 0n, denominator = 1n) {
      if (typeof numerator !== "bigint" || typeof denominator !== "bigint") {
        throw new TypeError("El numerador y denominador deben ser BigInt.");
      }
      if (denominator === 0n) throw new RangeError("El denominador no puede ser cero.");
      if (denominator < 0n) {
        numerator = -numerator;
        denominator = -denominator;
      }
      const divisor = gcd(numerator, denominator);
      this.numerator = numerator / divisor;
      this.denominator = denominator / divisor;
      Object.freeze(this);
    }

    static parse(text) {
      if (typeof text !== "string") throw new TypeError("La entrada debe ser una cadena.");
      if (text.length > MAX_INPUT_LENGTH) throw new RangeError("La entrada es demasiado larga.");
      const match = /^([+-]?\d+)(?:\/([+-]?\d+))?$/.exec(text.trim());
      if (!match) throw new SyntaxError("Introduce un entero o una fracción como -3/4.");
      return new Fraction(BigInt(match[1]), match[2] === undefined ? 1n : BigInt(match[2]));
    }

    add(other) {
      const value = requireFraction(other);
      return new Fraction(this.numerator * value.denominator + value.numerator * this.denominator,
        this.denominator * value.denominator);
    }

    subtract(other) {
      return this.add(requireFraction(other).negate());
    }

    multiply(other) {
      const value = requireFraction(other);
      return new Fraction(this.numerator * value.numerator, this.denominator * value.denominator);
    }

    divide(other) {
      const value = requireFraction(other);
      if (value.numerator === 0n) throw new RangeError("No se puede dividir por cero.");
      return new Fraction(this.numerator * value.denominator, this.denominator * value.numerator);
    }

    negate() {
      return new Fraction(-this.numerator, this.denominator);
    }

    equals(other) {
      const value = requireFraction(other);
      return this.numerator === value.numerator && this.denominator === value.denominator;
    }

    toString() {
      return this.denominator === 1n ? this.numerator.toString() : `${this.numerator}/${this.denominator}`;
    }

    toJSON() {
      return this.toString();
    }
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { Fraction };
  } else {
    root.MAV = Object.assign(root.MAV || {}, { Fraction });
  }
}(globalThis));
