import Fastify, { type FastifyError } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import type { AreaService } from "../../application/areas.js";
import { NotFoundError, type GoalService } from "../../application/goals.js";
import { ValidationError } from "../../domain/rules.js";
import { registerAreaRoutes } from "./areaRoutes.js";
import { registerAuth, type AuthConfig } from "./auth.js";
import { isAllowedOrigin } from "./corsOrigin.js";
import { registerGoalRoutes } from "./goalRoutes.js";

export interface ServerOptions {
  auth: AuthConfig;
  logger?: boolean;
  /** Los tests E2E hacen muchos logins seguidos desde la misma IP. */
  rateLimits?: boolean;
}

export interface Services {
  goals: GoalService;
  areas: AreaService;
}

export async function buildServer({ goals, areas }: Services, options: ServerOptions) {
  const app = Fastify({ logger: options.logger ?? true, bodyLimit: 64 * 1024 });
  // La API solo devuelve JSON: una CSP (pensada para páginas) no aporta nada aquí.
  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, { origin: isAllowedOrigin, methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"] });
  if (options.rateLimits !== false) await app.register(rateLimit, { max: 300, timeWindow: "1 minute" });

  // Los errores de dominio llegan con su mensaje; cualquier otro se registra y sale como genérico, para no
  // filtrar detalles internos (columnas, mensajes del driver) a internet.
  app.setErrorHandler((error: FastifyError, request, reply) => {
    if (error instanceof ValidationError) return reply.code(400).send({ error: error.message });
    if (error instanceof NotFoundError) return reply.code(404).send({ error: error.message });
    const status = error.statusCode ?? 500;
    if (status >= 500) {
      request.log.error(error);
      return reply.code(500).send({ error: "Algo ha fallado en el servidor" });
    }
    return reply.code(status).send({ error: error.message });
  });

  app.get("/health", async () => ({ status: "ok" }));
  registerAuth(app, options.auth);
  registerGoalRoutes(app, goals);
  registerAreaRoutes(app, areas);
  return app;
}
