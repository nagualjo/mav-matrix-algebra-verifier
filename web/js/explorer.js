"use strict";

(function () {
  if (!globalThis.MAV || !MAV.lab) return;
  const { view: v, learning, lab, Fraction } = MAV;
  const id = name => document.getElementById(name);
  const output = id("cofactor-detail");
  let snapshot = lab.getSnapshot();
  let pinned = null;
  let hovered = null;
  let focused = null;
  let method = "sarrus";
  let step = 0;
  let row = 0;

  function target(button) {
    return { kind: button.dataset.kind, row: Number(button.dataset.row), column: Number(button.dataset.column) };
  }
  function same(a, b) { return !!a && !!b && a.kind === b.kind && a.row === b.row && a.column === b.column; }
  function buttons() { return document.querySelectorAll(".matrix-cell"); }
  function label(kind) { return kind === "adjugate" ? "Adjunta" : "Inversa"; }
  function coordinates(rowIndex, columnIndex) { return "(" + (rowIndex + 1) + ", " + (columnIndex + 1) + ")"; }
  function line(text) { return v.element("p", "detail-line", text); }
  function mathLine(parts) {
    const p = v.element("p", "math-expression");
    parts.forEach(part => p.append(part instanceof Fraction ? v.number(part) : document.createTextNode(part)));
    return p;
  }
  function block(title, ...children) {
    const b = v.element("div", "detail-block");
    children.filter(child => child.classList?.contains("matrix-brackets") || child.classList?.contains("math-expression"))
      .forEach(child => {
        child.tabIndex = 0;
        child.setAttribute("role", "region");
        child.setAttribute("aria-label", child.classList.contains("matrix-brackets") ? "Matriz de la explicación" : "Expresión matemática");
      });
    b.append(v.element("h4", "", title), ...children);
    return b;
  }

  function renderDetail() {
    const current = hovered || focused || pinned;
    buttons().forEach(button => {
      const t = target(button);
      button.setAttribute("aria-pressed", String(same(t, pinned)));
      button.classList.toggle("is-preview", same(t, current));
      button.setAttribute("aria-controls", "cofactor-detail");
    });
    output.hidden = !current || !snapshot;
    id("explorer-empty").hidden = !!current && !!snapshot;
    if (!current || !snapshot) return;
    const d = learning.cofactorDetail(snapshot.input, current.row, current.column, current.kind);
    id("detail-title").textContent = label(d.kind) + " " + coordinates(d.outputRow, d.outputColumn);
    const source = v.matrixTable(snapshot.input, "Matriz original A", (td, i, j) => {
      const removed = i === d.row || j === d.column;
      td.classList.add(removed ? "excluded-cell" : "surviving-cell");
      td.setAttribute("aria-label", "Fila " + (i + 1) + ", columna " + (j + 1) + ", " +
        snapshot.input[i][j].toString() + (removed ? ", eliminada" : ", permanece"));
    });
    const sourceScroll = v.element("div", "learning-scroll");
    sourceScroll.tabIndex = 0;
    sourceScroll.setAttribute("role", "region");
    sourceScroll.setAttribute("aria-label", "Matriz original con fila y columna eliminadas");
    sourceScroll.append(source);
    const minorScroll = v.element("div", "learning-scroll");
    minorScroll.tabIndex = 0;
    minorScroll.setAttribute("role", "region");
    minorScroll.setAttribute("aria-label", "Menor complementario 2 por 2");
    minorScroll.append(v.matrixTable(d.minor, "Menor complementario"));
    const origin = block("1 · Origen en A", line("Se eliminan la fila " + (d.row + 1) + " y la columna " + (d.column + 1) + ". Las celdas tachadas quedan fuera."), sourceScroll);
    const minor = block("2 · Menor y signo", minorScroll,
      mathLine(["det(M" + coordinates(d.row, d.column) + ") = ", d.minorDeterminant]),
      mathLine(["(−1)^(" + (d.row + 1) + "+" + (d.column + 1) + ") = ", d.sign]));
    const result = block("3 · Transposición y resultado",
      line("C" + coordinates(d.row, d.column) + " pasa a " + label(d.kind) + " " + coordinates(d.outputRow, d.outputColumn) + "."),
      mathLine(["C = ", d.sign, " × (", d.minorDeterminant, ") = ", d.cofactor]));
    if (d.kind === "inverse") result.append(mathLine(["A⁻¹ = C / det(A) = ", d.cofactor, " / (", d.determinant, ") = ", d.value]));
    else result.append(mathLine(["Adj(A)" + coordinates(d.outputRow, d.outputColumn) + " = ", d.value]));
    id("detail-content").replaceChildren(origin, minor, result);
  }

  function clearSelection() { pinned = null; hovered = null; focused = null; renderDetail(); }
  document.addEventListener("pointerover", event => {
    const button = event.target.closest(".matrix-cell");
    if (button && event.pointerType !== "touch" && !button.contains(event.relatedTarget)) {
      hovered = target(button); renderDetail();
    }
  });
  document.addEventListener("pointerout", event => {
    const button = event.target.closest(".matrix-cell");
    if (button && event.pointerType !== "touch" && !button.contains(event.relatedTarget)) {
      hovered = null; renderDetail();
    }
  });
  document.addEventListener("focusin", event => {
    const button = event.target.closest(".matrix-cell");
    if (button && button.matches(":focus-visible")) { focused = target(button); hovered = null; renderDetail(); }
    else if (!button && !output.contains(event.target) && focused) { focused = null; renderDetail(); }
  });
  document.addEventListener("click", event => {
    const button = event.target.closest(".matrix-cell");
    if (!button) return;
    const t = target(button);
    pinned = same(t, pinned) ? null : t;
    hovered = null; focused = null; renderDetail();
  });
  function closeDetail() {
    const selected = pinned || hovered || focused;
    if (selected) [...buttons()].find(button => same(target(button), selected))?.focus();
    clearSelection();
  }
  id("close-detail").addEventListener("click", closeDetail);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !output.hidden) { event.preventDefault(); closeDetail(); }
  });

  document.addEventListener("mav:pending", () => { snapshot = null; clearSelection(); });
  document.addEventListener("mav:matrix", event => { snapshot = event.detail; clearSelection(); });
  renderDetail();
}());
