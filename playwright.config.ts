import { defineConfig, devices } from "@playwright/test";
import { hashPassword } from "./backend/src/infrastructure/http/passwordHash.ts";

const BACKEND_PORT = 3099;
const FRONTEND_PORT = 5199;

/** Credenciales solo de los E2E, contra la base de datos de test (nunca la real). */
export const E2E_USER = "e2e";
export const E2E_PASSWORD = "contraseña-solo-para-e2e";
const E2E_HASH = hashPassword(E2E_PASSWORD);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  globalSetup: "./e2e/global-setup.ts",
  use: { baseURL: `http://localhost:${FRONTEND_PORT}`, trace: "retain-on-failure" },
  webServer: [
    {
      command: "npx tsx src/index.ts",
      cwd: "backend",
      port: BACKEND_PORT,
      reuseExistingServer: false,
      env: {
        PORT: String(BACKEND_PORT),
        DATABASE_URL: process.env.TEST_DATABASE_URL ?? "",
        LOGIN_USERNAME: E2E_USER,
        LOGIN_PASSWORD_HASH: E2E_HASH,
        SESSION_SECRET: "e2e".repeat(12),
        RATE_LIMITS: "off",
      },
    },
    {
      command: `npx vite --port ${FRONTEND_PORT} --strictPort`,
      port: FRONTEND_PORT,
      reuseExistingServer: false,
      env: { VITE_API_URL: `http://localhost:${BACKEND_PORT}` },
    },
  ],
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
