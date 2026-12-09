import { defineConfig, devices } from "@playwright/test";

// Уникальная БД на каждый прогон: не нужно удалять файл, который мог
// остаться заблокированным сервером предыдущего запуска (Windows).
const e2eDatabasePath = `data/e2e-${Date.now()}.db`;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  globalSetup: "./tests/global.setup.ts",
  use: {
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "e2e",
      testDir: "tests/e2e",
      use: {
        ...devices["Desktop Chrome"],
        baseURL: "http://localhost:5173/BookTracker_mvp/",
      },
    },
    {
      name: "visual",
      testDir: "tests/visual",
      use: {
        ...devices["Desktop Chrome"],
        baseURL: "http://localhost:6006",
      },
    },
  ],
  webServer: [
    {
      // node напрямую (без npm-обёртки): процесс корректно завершается на Windows
      command: "node --import tsx src/index.ts",
      cwd: "server",
      env: {
        PORT: "4000",
        CORS_ORIGIN: "http://localhost:5173",
        DATABASE_PATH: e2eDatabasePath,
      },
      url: "http://localhost:4000/api/health",
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: "npm run dev -- --port 5173 --strictPort",
      url: "http://localhost:5173/BookTracker_mvp/",
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: "npm run storybook -- --ci",
      url: "http://localhost:6006",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
