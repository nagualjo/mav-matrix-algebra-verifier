"use strict";

const path = require("node:path");
const { spawnSync } = require("node:child_process");

const result = spawnSync(
  process.execPath,
  [require.resolve("@playwright/test/cli"), ...process.argv.slice(2)],
  {
    cwd: __dirname,
    env: {
      ...process.env,
      PLAYWRIGHT_BROWSERS_PATH: path.resolve(__dirname, "../../.browser-tools"),
    },
    stdio: "inherit",
  },
);

if (result.error) throw result.error;
process.exit(result.status ?? 1);
