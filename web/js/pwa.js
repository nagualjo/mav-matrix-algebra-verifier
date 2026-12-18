"use strict";

(function () {
  const status = document.getElementById("pwa-status");
  const message = document.getElementById("pwa-message");
  const install = document.getElementById("pwa-install");
  const update = document.getElementById("pwa-update");
  const native = globalThis.Capacitor?.isNativePlatform?.() ||
    (location.protocol === "https:" && location.hostname === "localhost");
  if (native || !["http:", "https:"].includes(location.protocol) || !globalThis.isSecureContext || !("serviceWorker" in navigator)) return;

  let installPrompt = null;
  let registration = null;
  let reloadRequested = false;
  let newerController = false;
  let controller = navigator.serviceWorker.controller;
  status.hidden = false;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault(); installPrompt = event; install.hidden = false;
  });
  window.addEventListener("appinstalled", () => { installPrompt = null; install.hidden = true; });
  install.addEventListener("click", async () => {
    if (!installPrompt) return;
    const prompt = installPrompt; installPrompt = null; install.hidden = true;
    await prompt.prompt();
  });
  update.addEventListener("click", () => {
    if (registration?.waiting) {
      reloadRequested = true;
      registration.waiting.postMessage({ type: "MAV_ACTIVATE" });
      message.textContent = "Aplicando la actualización…";
    } else if (newerController) location.reload();
  });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloadRequested) { location.reload(); return; }
    if (controller && controller !== navigator.serviceWorker.controller) {
      newerController = true; message.textContent = "Hay una actualización disponible."; update.hidden = false;
    }
    controller = navigator.serviceWorker.controller;
  });
  function waiting() {
    if (registration?.waiting && navigator.serviceWorker.controller) {
      message.textContent = "Hay una actualización disponible."; update.hidden = false;
    }
  }
  const base = new URL("./", document.baseURI);
  navigator.serviceWorker.register(new URL("sw.js", base), { scope: base.href, updateViaCache: "none" })
    .then(reg => {
      registration = reg;
      waiting();
      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        if (worker) worker.addEventListener("statechange", () => { if (worker.state === "installed") waiting(); });
      });
      return navigator.serviceWorker.ready;
    }).then(() => {
      if (update.hidden) message.textContent = "Disponible sin conexión en este navegador.";
    }).catch(() => { message.textContent = "No se pudo preparar el acceso sin conexión. Revisa la conexión y vuelve a abrir la página."; });
}());
