"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { app, BrowserWindow, net, protocol, session } = require("electron");
const { resolveWebResource, isAppAddress } = require("./security.cjs");

app.enableSandbox();
app.setAppUserModelId("io.github.nagualjo.mav");
app.commandLine.appendSwitch("disable-background-networking");
app.commandLine.appendSwitch("disable-component-update");
protocol.registerSchemesAsPrivileged([
  { scheme: "mav", privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

function createWindow() {
  const window = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 360,
    minHeight: 480,
    show: false,
    backgroundColor: "#09090b",
    icon: path.join(app.getAppPath(), "desktop", "mav.ico"),
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  });

  window.once("ready-to-show", () => {
    if (process.env.MAV_TEST_HIDDEN !== "1") window.show();
  });

  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  for (const event of ["will-navigate", "will-redirect"]) {
    window.webContents.on(event, (navigation, address) => {
      if (!isAppAddress(address)) navigation.preventDefault();
    });
  }
  window.loadURL("mav://app/index.html");
}

app.whenReady().then(() => {
  const root = path.join(app.getAppPath(), "web");
  protocol.handle("mav", async request => {
    const file = resolveWebResource(root, request.url);
    if (!file) return new Response("Forbidden", { status: 403 });
    try {
      return await net.fetch(pathToFileURL(file).toString());
    } catch {
      return new Response("Not found", { status: 404 });
    }
  });

  const current = session.defaultSession;
  current.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  current.setPermissionCheckHandler(() => false);
  current.webRequest.onBeforeRequest(
    { urls: ["http://*/*", "https://*/*", "ws://*/*", "wss://*/*"] },
    (_details, callback) => callback({ cancel: true }),
  );
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
