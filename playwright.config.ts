import { defineConfig, devices } from "@playwright/test";

/*
 * Pruebas en navegador del sitio público (npm run test:e2e).
 * Necesita un build previo (npm run build). Usa Edge instalado en el equipo;
 * en CI usa el Chromium de Playwright.
 * No escribe en la base de datos: los envíos de formularios se simulan.
 */
const PORT = 3200;
const channel = process.env.CI ? undefined : "msedge";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"], channel } },
    { name: "movil", use: { ...devices["Pixel 7"], channel } },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/es`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
