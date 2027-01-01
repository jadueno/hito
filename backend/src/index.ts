import "./infrastructure/loadEnv.js";
import { createAreaService } from "./application/areas.js";
import { createGoalService } from "./application/goals.js";
import { pool } from "./infrastructure/db/pool.js";
import { createAreaRepository } from "./infrastructure/db/repositories/areaRepository.js";
import { createGoalRepository } from "./infrastructure/db/repositories/goalRepository.js";
import { buildServer } from "./infrastructure/http/server.js";

const required = ["DATABASE_URL", "LOGIN_USERNAME", "LOGIN_PASSWORD_HASH", "SESSION_SECRET"] as const;
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`Faltan variables de entorno: ${missing.join(", ")}. Mira backend/.env.example.`);
  process.exit(1);
}
if (process.env.SESSION_SECRET!.length < 32) {
  console.error("SESSION_SECRET tiene que tener al menos 32 caracteres.");
  process.exit(1);
}

const services = { goals: createGoalService(createGoalRepository(pool)), areas: createAreaService(createAreaRepository(pool)) };
const app = await buildServer(services, {
  auth: {
    username: process.env.LOGIN_USERNAME!,
    passwordHash: process.env.LOGIN_PASSWORD_HASH!,
    sessionSecret: process.env.SESSION_SECRET!,
  },
  rateLimits: process.env.RATE_LIMITS !== "off",
});

// Solo localhost por defecto: en el servidor la única puerta de entrada es nginx.
await app.listen({ port: Number(process.env.PORT ?? 3014), host: process.env.HOST ?? "127.0.0.1" });
