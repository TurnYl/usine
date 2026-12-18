// Lance le serveur de production sur DONNÉES FICTIVES pour Lighthouse CI (port 3300).
// Mêmes réglages que le banc Playwright ; secrets de test générés à chaque lancement, jamais commités.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";

const PORT = 3300;
const env = {
  ...process.env,
  NODE_ENV: "production",
  DATABASE_URL: "pglite:./.e2e/pglite",
  BETTER_AUTH_SECRET: randomBytes(32).toString("base64"),
  BETTER_AUTH_URL: `http://localhost:${PORT}`,
  CHEMIN_CLES_PUBLIQUES: "./.e2e/cles.json",
  DEPOTS_GITHUB: "usine-exemple/tableau-de-bord",
  ESPACE_LINEAR: "usine",
  E2E_MOT_DE_PASSE: `e2e-${randomBytes(12).toString("hex")}`,
};
const commande = `node --import tsx scripts/e2e-preparer.ts && next start --hostname 127.0.0.1 --port ${PORT}`;
const p = spawn(commande, { env, stdio: "inherit", shell: true });
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => p.kill(s));
p.on("exit", (code) => process.exit(code ?? 0));
