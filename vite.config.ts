/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // Los tests del backend son otro proyecto Node, con su propia base de datos de test.
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
});
