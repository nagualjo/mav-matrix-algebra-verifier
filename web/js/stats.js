"use strict";

(function (root) {
  const KEY = "mav.practice.v1";
  const categories = ["determinant", "sign", "inverse", "parameter"];
  const levels = ["initial", "intermediate", "advanced"];

  function score(correct, wrong, omitted) {
    if (![correct, wrong, omitted].every(value => Number.isSafeInteger(value) && value >= 0)) {
      throw new RangeError("Los recuentos deben ser enteros no negativos.");
    }
    const result = BigInt(correct) * 125n - BigInt(wrong) * 30n;
    if (result > BigInt(Number.MAX_SAFE_INTEGER) || result < BigInt(Number.MIN_SAFE_INTEGER)) throw new RangeError("Puntuación fuera de rango.");
    return Number(result);
  }

  function valid(record) {
    return !!record && typeof record.id === "string" && record.id.length > 0 && record.id.length <= 160 &&
      categories.includes(record.category) && levels.includes(record.level) &&
      ["practice", "exam"].includes(record.source) && [true, false, null].includes(record.correct) &&
      Number.isSafeInteger(record.time) && record.time >= 0 && record.time <= 8640000000000000;
  }

  function createStore(getStorage) {
    let records = [];
    let persistent = true;
    try {
      const raw = getStorage().getItem(KEY);
      if (raw !== null) {
        const data = JSON.parse(raw);
        if (!data || data.version !== 1 || !Array.isArray(data.records) || !data.records.every(valid)) {
          throw new Error("Datos de práctica incompatibles.");
        }
        records = data.records.slice(-1000);
      }
    } catch { persistent = false; }

    function save() {
      if (!persistent) return;
      try { getStorage().setItem(KEY, JSON.stringify({ version: 1, records })); }
      catch { persistent = false; }
    }
    return {
      get persistent() { return persistent; },
      list() { return records.map(record => ({ ...record })); },
      add(batch) {
        if (!Array.isArray(batch) || !batch.every(valid)) throw new TypeError("Registro de práctica inválido.");
        const known = new Set(records.map(record => record.id));
        for (const record of batch) {
          if (!known.has(record.id)) { records.push({ ...record }); known.add(record.id); }
        }
        records = records.slice(-1000);
        save();
      },
      clear() {
        records = [];
        try { getStorage().removeItem(KEY); persistent = true; }
        catch { persistent = false; }
      },
    };
  }

  function summarize(records) {
    const categoriesSummary = Object.fromEntries(categories.map(category => [category, { correct: 0, answered: 0, omitted: 0 }]));
    const days = new Map();
    let correct = 0, answered = 0, omitted = 0;
    for (const record of records) {
      if (!valid(record)) continue;
      const item = categoriesSummary[record.category];
      const day = new Date(record.time);
      const key = [day.getFullYear(), String(day.getMonth() + 1).padStart(2, "0"), String(day.getDate()).padStart(2, "0")].join("-");
      if (!days.has(key)) days.set(key, { day: key, correct: 0, answered: 0 });
      const entry = days.get(key);
      if (record.correct === null) { omitted++; item.omitted++; }
      else {
        answered++; item.answered++; entry.answered++;
        if (record.correct) { correct++; item.correct++; entry.correct++; }
      }
    }
    const percent = (a, b) => b ? Number((BigInt(a) * 100n + BigInt(b) / 2n) / BigInt(b)) : null;
    return { correct, answered, omitted, percent: percent(correct, answered), categories: categoriesSummary,
      days: [...days.values()].sort((a, b) => a.day.localeCompare(b.day)).slice(-10)
        .map(day => ({ ...day, percent: percent(day.correct, day.answered) })), percentOf: percent };
  }

  const api = Object.freeze({ KEY, score, createStore, summarize });
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MAV = Object.assign(root.MAV || {}, { stats: api });
}(globalThis));
