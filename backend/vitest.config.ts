import { defineConfig } from "vitest/config";

// Config propia para que vitest no herede el vite.config.ts del frontend. Los ficheros van de uno en uno:
// varios comparten la base de datos de test y la vacían antes de cada prueba.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    fileParallelism: false,
  },
});
