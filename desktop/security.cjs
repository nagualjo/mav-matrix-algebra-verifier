"use strict";

const path = require("node:path");

function resolveWebResource(root, address) {
  const match = /^mav:\/\/app(?:\/([^?#]*))?(?:[?#].*)?$/i.exec(address);
  if (!match) return null;

  let relative;
  try {
    relative = decodeURIComponent(match[1] || "index.html");
  } catch {
    return null;
  }
  if (/[\\\0:]/.test(relative) || relative.split("/").some(part => part === "." || part === "..")) {
    return null;
  }

  const file = path.resolve(root, relative);
  const fromRoot = path.relative(path.resolve(root), file);
  if (!fromRoot || fromRoot.startsWith("..") || path.isAbsolute(fromRoot)) return null;
  return file;
}

function isAppAddress(address) {
  return resolveWebResource(path.resolve("web"), address) !== null;
}

module.exports = { resolveWebResource, isAppAddress };
