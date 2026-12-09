import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Имя репозитория: сайт будет на https://daniilbukreev.github.io/BookTracker_mvp/
  base: "/BookTracker_mvp/",
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: true,
    exclude: ["server/**", "tests/**", "**/node_modules/**"],
    coverage: { reporter: ["text", "html"] },
  },
});
