import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const ORIGINE = `http://localhost:${PORT}`;
// Valeurs de test générées à chaque lancement : aucune n'est un secret réel ni commitée.
process.env.E2E_MOT_DE_PASSE ??= `e2e-${randomBytes(12).toString("hex")}`;
process.env.E2E_SECRET ??= randomBytes(32).toString("base64");

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: ORIGINE, trace: "retain-on-failure", ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
  projects: [{ name: "chrome", use: { channel: process.env.CI ? undefined : "chrome" } }],
  webServer: {
    command: `node --import tsx scripts/e2e-preparer.ts && next start --hostname 127.0.0.1 --port ${PORT}`,
    url: `${ORIGINE}/connexion`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      NODE_ENV: "production",
      DATABASE_URL: "pglite:./.e2e/pglite",
      BETTER_AUTH_SECRET: process.env.E2E_SECRET,
      BETTER_AUTH_URL: ORIGINE,
      CHEMIN_CLES_PUBLIQUES: "./.e2e/cles.json",
      DEPOTS_GITHUB: "usine-exemple/tableau-de-bord",
      ESPACE_LINEAR: "usine",
      E2E_MOT_DE_PASSE: process.env.E2E_MOT_DE_PASSE,
    },
  },
});
