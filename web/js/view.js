"use strict";

(function (root) {
  function element(tag, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  }

  function number(value) {
    if (value.denominator === 1n) return document.createTextNode(value.numerator.toString());
    const wrapper = element("span", "rational");
    wrapper.setAttribute("role", "math");
    wrapper.setAttribute("aria-label", value.numerator.toString() + " sobre " + value.denominator.toString());
    for (const [name, part] of [["numerator", value.numerator], ["denominator", value.denominator]]) {
      const piece = element("span", name, part.toString());
      piece.setAttribute("aria-hidden", "true");
      wrapper.append(piece);
    }
    return wrapper;
  }

  function matrixTable(values, label, decorate) {
    const brackets = element("div", "matrix-brackets");
    const table = element("table");
    const caption = element("caption", "sr-only", label);
    table.append(caption);
    const body = element("tbody");
    values.forEach((row, i) => {
      const tr = element("tr");
      row.forEach((value, j) => {
        const td = element("td");
        td.append(number(value));
        if (decorate) decorate(td, i, j);
        tr.append(td);
      });
      body.append(tr);
    });
    table.append(body);
    brackets.append(table);
    return brackets;
  }

  root.MAV = Object.assign(root.MAV || {}, { view: Object.freeze({ element, number, matrixTable }) });
}(globalThis));
