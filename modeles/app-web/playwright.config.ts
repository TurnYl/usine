import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const ORIGINE = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "tests/e2e",
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: ORIGINE, trace: "retain-on-failure", ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
  // Toujours `pnpm build` juste avant (leçon ingenierie-e2e-sur-build-perimee) : `pnpm test:e2e` le fait.
  webServer: {
    command: `next start --hostname 127.0.0.1 --port ${PORT}`,
    url: ORIGINE,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { NODE_ENV: "production" },
  },
});
