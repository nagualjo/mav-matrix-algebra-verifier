"use strict";

(function () {
  if (!globalThis.MAV || !MAV.practice || !MAV.stats || !MAV.view) return;
  const { practice: p, stats: s, view: v, Fraction } = MAV;
  const id = name => document.getElementById(name);
  const labels = { determinant: "Determinante", sign: "Signo del determinante", inverse: "Celda de la inversa", parameter: "Parámetro" };
  const signLabels = { negative: "det(A) < 0", zero: "det(A) = 0", positive: "det(A) > 0" };
  const diagnoses = { signo: "un cambio de signo", indices: "un intercambio de índices", division: "omitir la división por el determinante" };
  let store = s.createStore(() => window.localStorage);
  let mode = "practice", question = null, checked = false, questionId = "", simulation = null, sequence = 0;

  function seed() {
    if (globalThis.crypto && typeof crypto.getRandomValues === "function") {
      const value = new Uint32Array(1);
      crypto.getRandomValues(value);
      return String(value[0]);
    }
    return String(Date.now() >>> 0);
  }
  function uniqueId() { return String(Date.now()) + "-" + (++sequence) + "-" + seed(); }
  function error(element, message) { element.textContent = message || ""; element.hidden = !message; }
  function numberValue(text) { return v.number(Fraction.parse(text)); }
  function optionLabel(q, value) { return q.type === "sign" ? signLabels[value] : value; }

  function drawQuestion(host, q) {
    let prompt;
    if (q.type === "inverse") prompt = "¿Cuánto vale la celda (" + (q.target.row + 1) + ", " + (q.target.column + 1) + ") de A⁻¹?";
    else if (q.type === "sign") prompt = "¿Qué relación cumple el determinante de A?";
    else if (q.type === "parameter") prompt = "¿Qué valor de x hace singular a A?";
    else prompt = "¿Cuál es el determinante de A?";
    const title = v.element("h2", "question-prompt", prompt);
    const values = q.matrix.map(row => row.map(value => Fraction.parse(value)));
    const table = v.matrixTable(values, "Matriz A", (td, i, j) => {
      if (q.variable && i === q.variable.row && j === q.variable.column) td.replaceChildren("x");
    });
    const region = v.element("div", "learning-scroll");
    region.setAttribute("role", "region");
    region.setAttribute("aria-label", "Matriz del ejercicio");
    region.tabIndex = 0;
    region.append(table);
    host.replaceChildren(v.element("p", "guide-progress", labels[q.type]), title, region);
  }

  function drawOptions(host, q, name, selected, onChange) {
    host.replaceChildren(v.element("legend", "", "Selecciona una respuesta"));
    q.options.forEach((value, index) => {
      const label = v.element("label", "answer-option");
      const input = v.element("input");
      input.type = "radio"; input.name = name; input.value = value; input.checked = selected === value;
      input.addEventListener("change", () => { if (onChange) onChange(value); });
      const letter = v.element("span", "option-letter", String.fromCharCode(65 + index));
      const content = v.element("span");
      content.append(q.type === "sign" ? document.createTextNode(signLabels[value]) : numberValue(value));
      label.append(input, letter, content);
      host.append(label);
    });
  }

  function showExplanation(host, q, result) {
    host.append(v.element("h3", "", result.omitted ? "Pregunta omitida" : result.correct ? "Respuesta correcta" : "Respuesta incorrecta"));
    host.append(v.element("p", "", "Respuesta esperada: " + optionLabel(q, q.answer) + "."));
    if (result.diagnostics.length) {
      host.append(v.element("p", "", "Tu respuesta es compatible con " + result.diagnostics.map(key => diagnoses[key]).join(" o ") + "."));
    }
    const list = v.element("ol", "explanation-list");
    p.explanation(q).forEach(text => list.append(v.element("li", "", text)));
    host.append(list);
  }

  function renderPractice() {
    const level = id("practice-level").value;
    const type = mode === "exam" ? "inverse" : id("practice-type").value;
    let next;
    try { next = p.generate(id("practice-seed").value, level, type); }
    catch (e) { error(id("practice-seed-error"), e.message); return false; }
    error(id("practice-seed-error"), "");
    question = next; checked = false; questionId = uniqueId();
    id("practice-seed").value = next.seed;
    id("mode-practice").setAttribute("aria-pressed", String(mode === "practice"));
    id("mode-exam").setAttribute("aria-pressed", String(mode === "exam"));
    id("practice-type-label").hidden = mode === "exam";
    id("mode-description").textContent = mode === "exam"
      ? "Escribe una fracción exacta. Solo se explicará la celda solicitada después de verificarla."
      : "Elige una de las tres respuestas y verifica tu elección para ver la explicación.";
    drawQuestion(id("practice-question"), question);
    id("practice-options").hidden = mode === "exam";
    id("practice-entry").hidden = mode !== "exam";
    if (mode === "practice") drawOptions(id("practice-options"), question, "practice-answer", null);
    else id("practice-options").replaceChildren(v.element("legend", "", "Selecciona una respuesta"));
    id("practice-value").value = "";
    id("practice-value").disabled = false;
    id("practice-verify").disabled = false;
    id("practice-feedback").hidden = true;
    id("practice-feedback").replaceChildren();
    error(id("practice-answer-error"), "");
    return true;
  }

  id("practice-replay").addEventListener("click", renderPractice);
  id("practice-random").addEventListener("click", () => { id("practice-seed").value = seed(); renderPractice(); });
  for (const name of ["practice-level", "practice-type"]) id(name).addEventListener("change", renderPractice);
  function switchMode(next) {
    if (mode === next) return;
    const previous = mode;
    mode = next;
    if (!renderPractice()) mode = previous;
  }
  id("mode-practice").addEventListener("click", () => switchMode("practice"));
  id("mode-exam").addEventListener("click", () => switchMode("exam"));
  id("practice-answer-form").addEventListener("submit", event => {
    event.preventDefault();
    if (!question || checked) return;
    const chosen = mode === "exam" ? id("practice-value").value : document.querySelector('input[name="practice-answer"]:checked')?.value;
    let result;
    try {
      if (!chosen) throw new Error(mode === "exam" ? "Escribe una respuesta." : "Selecciona una respuesta.");
      result = p.evaluate(question, chosen);
    } catch (e) { error(id("practice-answer-error"), e.message); return; }
    error(id("practice-answer-error"), "");
    checked = true;
    id("practice-verify").disabled = true;
    id("practice-value").disabled = true;
    id("practice-options").querySelectorAll("input").forEach(input => { input.disabled = true; });
    const feedback = id("practice-feedback");
    feedback.replaceChildren(); showExplanation(feedback, question, result); feedback.hidden = false;
    feedback.tabIndex = -1; feedback.focus();
    store.add([{ id: questionId, category: question.type, level: question.level, source: "practice", correct: result.correct, time: Date.now() }]);
  });

  function drawSimulation() {
    const q = simulation.questions[simulation.index];
    id("simulation-progress").textContent = "Pregunta " + (simulation.index + 1) + " de 8 · " +
      simulation.answers.filter(value => value !== null).length + " respondidas";
    drawQuestion(id("simulation-question"), q);
    drawOptions(id("simulation-options"), q, "simulation-answer", simulation.answers[simulation.index], value => {
      simulation.answers[simulation.index] = value; drawMap();
      id("simulation-progress").textContent = "Pregunta " + (simulation.index + 1) + " de 8 · " + simulation.answers.filter(x => x !== null).length + " respondidas";
    });
    id("simulation-prev").disabled = simulation.index === 0;
    id("simulation-next").disabled = simulation.index === 7;
    drawMap();
  }
  function drawMap() {
    const map = id("simulation-map");
    map.replaceChildren();
    simulation.questions.forEach((_, index) => {
      const answered = simulation.answers[index] !== null;
      const button = v.element("button", "map-button", String(index + 1));
      button.type = "button";
      button.setAttribute("aria-label", "Pregunta " + (index + 1) + (answered ? ", respondida" : ", en blanco"));
      if (index === simulation.index) button.setAttribute("aria-current", "step");
      button.dataset.answered = String(answered);
      button.addEventListener("click", () => { simulation.index = index; hideConfirm(); drawSimulation(); id("simulation-progress").focus(); });
      map.append(button);
    });
  }
  function hideConfirm() { id("simulation-confirm").hidden = true; id("simulation-cancel-confirm").hidden = true; }
  function resetSimulation() {
    simulation = null;
    id("simulation-active").hidden = true; id("simulation-setup").hidden = false;
    hideConfirm();
  }
  id("simulation-start").addEventListener("click", () => {
    let questions;
    try { questions = p.session(id("simulation-seed").value, id("simulation-level").value); }
    catch (e) { error(id("simulation-error"), e.message); return; }
    error(id("simulation-error"), "");
    simulation = { questions, answers: Array(8).fill(null), index: 0, id: uniqueId() };
    id("simulation-setup").hidden = true; id("simulation-result").hidden = true;
    id("simulation-result").replaceChildren(); id("simulation-active").hidden = false;
    hideConfirm(); drawSimulation(); id("simulation-progress").focus();
  });
  for (const [name, delta] of [["simulation-prev", -1], ["simulation-next", 1]]) {
    id(name).addEventListener("click", () => { if (simulation) {
      simulation.index = Math.max(0, Math.min(7, simulation.index + delta));
      hideConfirm(); drawSimulation(); id("simulation-progress").focus();
    } });
  }
  id("simulation-skip").addEventListener("click", () => { if (simulation) { simulation.answers[simulation.index] = null; drawSimulation(); } });
  id("simulation-finish").addEventListener("click", () => { hideConfirm(); id("simulation-confirm").hidden = false; id("simulation-confirm-yes").focus(); });
  id("simulation-confirm-no").addEventListener("click", () => { hideConfirm(); id("simulation-finish").focus(); });
  id("simulation-cancel").addEventListener("click", () => { hideConfirm(); id("simulation-cancel-confirm").hidden = false; id("simulation-cancel-yes").focus(); });
  id("simulation-cancel-no").addEventListener("click", () => { hideConfirm(); id("simulation-cancel").focus(); });
  id("simulation-cancel-yes").addEventListener("click", () => { resetSimulation(); id("simulation-start").focus(); });

  function cents(value) {
    const sign = value < 0 ? "−" : "";
    const n = BigInt(value < 0 ? -value : value);
    return sign + String(n / 100n) + "," + String(n % 100n).padStart(2, "0");
  }
  id("simulation-confirm-yes").addEventListener("click", () => {
    if (!simulation) return;
    const results = simulation.questions.map((q, i) => simulation.answers[i] === null ? null : p.evaluate(q, simulation.answers[i]));
    const correct = results.filter(r => r && r.correct).length;
    const wrong = results.filter(r => r && !r.correct).length;
    const omitted = 8 - correct - wrong;
    const time = Date.now();
    store.add(simulation.questions.map((q, i) => ({ id: simulation.id + ":" + i, category: q.type, level: q.level,
      source: "exam", correct: results[i] === null ? null : results[i].correct, time })));
    const host = id("simulation-result");
    host.replaceChildren(v.element("h2", "", "Resultado del simulacro"),
      v.element("p", "score-value", cents(s.score(correct, wrong, omitted)) + " puntos"),
      v.element("p", "", correct + " aciertos · " + wrong + " fallos · " + omitted + " omisiones"));
    simulation.questions.forEach((q, i) => {
      const detail = v.element("details", "review-item");
      detail.append(v.element("summary", "", "Pregunta " + (i + 1) + " · " + (results[i] === null ? "Omitida" : results[i].correct ? "Correcta" : "Incorrecta")));
      const content = v.element("div", "review-content");
      drawQuestion(content, q);
      content.append(v.element("p", "", "Tu respuesta: " + (simulation.answers[i] === null ? "En blanco" : optionLabel(q, simulation.answers[i]))));
      showExplanation(content, q, results[i] || { omitted: true, correct: false, diagnostics: [] });
      detail.append(content); host.append(detail);
    });
    resetSimulation(); host.hidden = false; host.tabIndex = -1; host.focus();
  });

  function renderStats() {
    const records = store.list();
    const summary = s.summarize(records);
    id("storage-notice").textContent = store.persistent
      ? "Los datos se guardan únicamente en este dispositivo. Se conservan los últimos 1.000 registros."
      : "El almacenamiento no está disponible o contiene datos incompatibles. La actividad actual solo se conserva en memoria.";
    const host = id("stats-content");
    host.replaceChildren();
    id("stats-clear").disabled = records.length === 0 && store.persistent;
    if (!records.length) { host.append(v.element("p", "empty-note", "Aún no hay resultados. Completa una práctica o un simulacro.")); return; }
    const tiles = v.element("div", "stats-tiles");
    for (const [label, value] of [["Respondidas", summary.answered], ["Aciertos", summary.correct], ["Omitidas", summary.omitted], ["Precisión", summary.percent === null ? "Sin datos" : summary.percent + " %"]]) {
      const tile = v.element("div", "stat-tile");
      tile.append(v.element("p", "", label), v.element("strong", "", String(value))); tiles.append(tile);
    }
    host.append(tiles, v.element("h2", "stats-heading", "Aciertos por tipo"),
      v.element("p", "learning-hint", "La precisión divide los aciertos entre las respuestas dadas. Las omisiones se muestran por separado."));
    for (const [key, item] of Object.entries(summary.categories)) {
      const line = v.element("p", "stat-line", labels[key] + " · " + item.correct + " de " + item.answered + " respuestas · " + item.omitted + " omisiones");
      host.append(line);
    }
    host.append(v.element("h2", "stats-heading", "Evolución por día"));
    for (const day of summary.days) {
      const line = v.element("div", "trend-line");
      line.append(v.element("span", "", day.day + " · " + (day.percent === null ? "Sin respuestas" : day.percent + " %")));
      if (day.percent !== null) {
        const bar = v.element("progress"); bar.max = 100; bar.value = day.percent;
        bar.setAttribute("aria-label", "Precisión del " + day.day); line.append(bar);
      }
      host.append(line);
    }
  }
  id("stats-clear").addEventListener("click", () => { id("stats-confirm").hidden = false; id("stats-clear-yes").focus(); });
  id("stats-clear-no").addEventListener("click", () => { id("stats-confirm").hidden = true; id("stats-clear").focus(); });
  id("stats-clear-yes").addEventListener("click", () => { store.clear(); id("stats-confirm").hidden = true; renderStats(); id("stats-content").tabIndex = -1; id("stats-content").focus(); });
  window.addEventListener("storage", event => { if (event.key === s.KEY || event.key === null) { store = s.createStore(() => window.localStorage); renderStats(); } });

  const views = [...document.querySelectorAll("[data-view]")];
  const links = [...document.querySelectorAll(".app-nav a")];
  function navigate(event) {
    const requested = location.hash.slice(1);
    if (requested && !views.some(view => view.id === requested)) return;
    const name = requested || "laboratorio";
    views.forEach(view => { view.hidden = view.id !== name; });
    links.forEach(link => { if (link.getAttribute("href") === "#" + name) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current"); });
    if (name === "progreso") renderStats();
    if (event && requested) {
      const heading = id(name).querySelector("h1");
      heading.tabIndex = -1; heading.focus({ preventScroll: true });
    }
  }
  window.addEventListener("hashchange", navigate);
  id("practice-seed").value = seed(); id("simulation-seed").value = seed();
  renderPractice(); renderStats(); navigate();
}());
