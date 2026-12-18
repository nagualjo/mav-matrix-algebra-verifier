"use strict";

(function () {
  const result = document.getElementById("result");
  const status = document.getElementById("status");

  if (typeof BigInt !== "function") {
    result.textContent = "BigInt no disponible";
    status.textContent = "Este WebView no admite aritmética BigInt.";
    return;
  }

  const value = BigInt("9007199254740993") + BigInt(1);
  result.textContent = value.toString();
  status.textContent = "Resultado calculado localmente con BigInt.";
}());
