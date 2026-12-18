"use strict";

(function () {
  const byId = id => document.getElementById(id);
  const form = byId("matrix-form");
  const notice = byId("runtime-notice");
  if (typeof BigInt !== "function" || !globalThis.MAV || !MAV.Fraction || !MAV.matrix) {
    form.querySelectorAll("input, button").forEach(control => { control.disabled = true; });
    byId("result-state").textContent = "No disponible";
    byId("empty-title").textContent = "Cálculo no disponible";
    byId("empty-description").textContent = "Usa un navegador compatible con BigInt para abrir el laboratorio.";
    return;
  }

  const { Fraction, matrix } = MAV;
  const fields = Array.from({ length: 9 }, (_, i) => byId("cell-" + (Math.floor(i / 3) + 1) + "-" + (i % 3 + 1)));
  const examples = Object.freeze({
    regular: ["1", "2", "0", "0", "1", "1", "2", "0", "1"],
    singular: ["1", "2", "3", "2", "4", "6", "0", "1", "1"],
  });
  let lastExample = "regular";
  let snapshot = null;
  MAV.lab = Object.freeze({ getSnapshot: () => snapshot });

  function errorFor(field) {
    return byId(field.id.replace("cell-", "error-"));
  }

  function setError(field, message) {
    const error = errorFor(field);
    error.textContent = message || "";
    error.hidden = !message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function parseField(field) {
    try {
      const value = Fraction.parse(field.value);
      setError(field, "");
      return value;
    } catch (error) {
      let message = "Escribe un entero o una fracción.";
      if (error instanceof RangeError) {
        message = field.value.length > 256 ? "La entrada es demasiado larga." : "El denominador no puede ser cero.";
      }
      setError(field, message);
      return null;
    }
  }

  function announce(message) {
    byId("announcement").textContent = message;
  }

  function showPending() {
    snapshot = null;
    document.dispatchEvent(new CustomEvent("mav:pending"));
    byId("results-content").hidden = true;
    byId("results-empty").hidden = false;
    byId("result-state").textContent = "Por calcular";
    byId("result-state").dataset.dirty = "true";
    byId("empty-title").textContent = "Matriz modificada";
    byId("empty-description").textContent = "Pulsa Calcular resultados para actualizar los valores.";
    scheduleOverflow();
  }

  function numberNode(value) {
    const text = value.toString();
    if (value.denominator === 1n) return document.createTextNode(text);
    const wrapper = document.createElement("span");
    wrapper.className = "rational";
    wrapper.setAttribute("role", "math");
    wrapper.setAttribute("aria-label", value.numerator.toString() + " sobre " + value.denominator.toString());
    for (const [className, part] of [["numerator", value.numerator], ["denominator", value.denominator]]) {
      const piece = document.createElement("span");
      piece.className = className;
      piece.setAttribute("aria-hidden", "true");
      piece.textContent = part.toString();
      wrapper.append(piece);
    }
    return wrapper;
  }

  let overflowFrame = 0;
  const overflowObserver = typeof ResizeObserver === "function"
    ? new ResizeObserver(scheduleOverflow) : null;

  function scheduleOverflow() {
    if (!overflowFrame) overflowFrame = requestAnimationFrame(updateOverflow);
  }

  function updateOverflow() {
    overflowFrame = 0;
    const panel = document.querySelector(".determinant-panel");
    if (panel && panel.getClientRects().length) {
      const style = getComputedStyle(panel);
      const available = panel.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        - panel.querySelector(".determinant-label").getBoundingClientRect().width
        - byId("matrix-kind").getBoundingClientRect().width - 2 * parseFloat(style.columnGap);
      const width = byId("determinant-number").getBoundingClientRect().width;
      panel.dataset.wide = String(width > available + 1);
    }
    let editorOverflow = false;
    fields.forEach(field => {
      const overflowing = field.clientWidth > 0 && field.scrollWidth > field.clientWidth + 1;
      field.parentElement.querySelector(".field-scroll-mark").hidden = !overflowing;
      const errorId = field.id.replace("cell-", "error-");
      field.setAttribute("aria-describedby", overflowing ? errorId + " editor-scroll-hint" : errorId);
      editorOverflow ||= overflowing;
    });
    byId("editor-scroll-hint").hidden = !editorOverflow;
    document.querySelectorAll(".overflow-view").forEach(view => {
      const scroll = view.querySelector(".overflow-scroll");
      const hint = view.querySelector(".scroll-hint");
      const overflowing = scroll.clientWidth > 0 && scroll.scrollWidth > scroll.clientWidth + 1;
      hint.hidden = !overflowing;
      if (overflowing) {
        scroll.tabIndex = 0;
        scroll.setAttribute("aria-describedby", hint.id);
      } else {
        scroll.removeAttribute("tabindex");
        scroll.removeAttribute("aria-describedby");
      }
    });
  }

  function observeOverflow() {
    if (overflowObserver) {
      overflowObserver.disconnect();
      document.querySelectorAll(".editor-grid, .determinant-panel, .overflow-scroll, .overflow-scroll > *")
        .forEach(element => overflowObserver.observe(element));
    }
    scheduleOverflow();
  }

  window.addEventListener("resize", scheduleOverflow);
  if (document.fonts) document.fonts.ready.then(scheduleOverflow);

  function matrixView(values, label, id) {
    const view = document.createElement("div");
    view.className = "overflow-view";
    const scroll = document.createElement("div");
    scroll.className = "matrix-scroll overflow-scroll";
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", label);
    const brackets = document.createElement("div");
    brackets.className = "matrix-brackets";
    const table = document.createElement("table");
    const caption = document.createElement("caption");
    caption.className = "sr-only";
    caption.textContent = label;
    table.append(caption);
    const head = document.createElement("thead");
    const headings = document.createElement("tr");
    for (let column = 1; column <= 3; column++) {
      const th = document.createElement("th");
      th.scope = "col";
      const name = document.createElement("span");
      name.className = "sr-only";
      name.textContent = "Columna " + column;
      th.append(name);
      headings.append(th);
    }
    head.append(headings);
    table.append(head);
    const body = document.createElement("tbody");
    for (const [i, row] of values.entries()) {
      const tr = document.createElement("tr");
      for (const [j, value] of row.entries()) {
        const td = document.createElement("td");
        td.className = "matrix-cell-host";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "matrix-cell";
        button.dataset.kind = id;
        button.dataset.row = String(i);
        button.dataset.column = String(j);
        const spoken = value.denominator === 1n ? value.numerator.toString()
          : value.numerator.toString() + " sobre " + value.denominator.toString();
        button.setAttribute("aria-label", label + ", fila " + (i + 1) + ", columna " + (j + 1) + ", valor " + spoken);
        button.setAttribute("aria-pressed", "false");
        const visual = document.createElement("span");
        visual.setAttribute("aria-hidden", "true");
        visual.className = "matrix-cell-value";
        visual.append(numberNode(value));
        td.append(visual, button);
        tr.append(td);
      }
      body.append(tr);
    }
    table.append(body);
    brackets.append(table);
    scroll.append(brackets);
    const hint = document.createElement("p");
    hint.id = id + "-scroll-hint";
    hint.className = "scroll-hint";
    hint.hidden = true;
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↔";
    hint.append(arrow, document.createTextNode(" Desplaza horizontalmente con el dedo o las flechas."));
    view.append(scroll, hint);
    return view;
  }

  function calculate(moveFocus) {
    const values = fields.map(parseField);
    const invalid = values.indexOf(null);
    if (invalid !== -1) {
      showPending();
      announce("Corrige los campos señalados antes de calcular.");
      fields[invalid].focus();
      return false;
    }
    const input = [values.slice(0, 3), values.slice(3, 6), values.slice(6, 9)];
    const determinant = matrix.determinantSarrus(input);
    const singular = determinant.numerator === 0n;
    byId("determinant-number").replaceChildren(numberNode(determinant));
    byId("determinant-value").scrollLeft = 0;
    byId("matrix-kind").textContent = singular ? "Singular" : "Invertible";
    byId("matrix-kind").dataset.singular = String(singular);
    byId("adjugate-matrix").replaceChildren(matrixView(matrix.adjugate(input), "Matriz adjunta", "adjugate"));
    byId("inverse-matrix").replaceChildren();
    if (!singular) byId("inverse-matrix").append(matrixView(matrix.inverse(input), "Matriz inversa", "inverse"));
    byId("singular-message").hidden = !singular;
    byId("results-content").hidden = false;
    byId("results-empty").hidden = true;
    byId("result-state").textContent = "Calculada";
    delete byId("result-state").dataset.dirty;
    snapshot = { input, determinant, singular };
    document.dispatchEvent(new CustomEvent("mav:matrix", { detail: snapshot }));
    observeOverflow();
    announce(singular ? "Resultados calculados. La matriz es singular." : "Resultados calculados. La matriz es invertible.");
    if (moveFocus) byId("results-title").focus();
    return true;
  }

  function loadExample(name) {
    lastExample = name;
    fields.forEach((field, i) => {
      field.value = examples[name][i];
      setError(field, "");
    });
    calculate(false);
  }

  fields.forEach(field => {
    field.addEventListener("input", () => {
      if (field.hasAttribute("aria-invalid")) parseField(field);
      showPending();
    });
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    calculate(true);
  });
  byId("example-regular").addEventListener("click", () => loadExample("regular"));
  byId("example-singular").addEventListener("click", () => loadExample("singular"));
  byId("restore-matrix").addEventListener("click", () => {
    loadExample(lastExample);
    announce("Se restauró el último ejemplo.");
  });
  byId("clear-matrix").addEventListener("click", () => {
    fields.forEach(field => {
      field.value = "";
      setError(field, "");
    });
    showPending();
    announce("Matriz vacía. Introduce los nueve coeficientes.");
    fields[0].focus();
  });

  notice.hidden = true;
  calculate(false);
}());
