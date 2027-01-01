import type { FastifyInstance } from "fastify";
import { hashPassword, verifyPassword } from "./passwordHash.js";
import { createSessionToken, verifySessionToken } from "./sessionToken.js";

/** La única cuenta de esta instalación: quien despliega Hito pone la suya en el .env. */
export interface AuthConfig {
  username: string;
  passwordHash: string;
  sessionSecret: string;
}

const PUBLIC_PATHS = new Set(["/health", "/login"]);

/**
 * Hash con el que comparar cuando el usuario no existe: así un usuario equivocado tarda lo mismo que una
 * contraseña equivocada y la respuesta no delata si el usuario es el bueno.
 */
const DECOY_HASH = hashPassword("hito-decoy-password");

/**
 * Login de una sola persona (usuario + contraseña -> token firmado, sin estado en el servidor). Todas las
 * rutas piden `Authorization: Bearer <token>` salvo /health y /login. No hay alta de cuentas: quien quiera
 * usar Hito se lo instala con su propio usuario.
 */
export function registerAuth(app: FastifyInstance, config: AuthConfig): void {
  // Mucho más estricto que el límite general: /login es lo único que se puede intentar sin sesión.
  app.post("/login", { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } }, async (request, reply) => {
    const { username, password } = (request.body ?? {}) as { username?: unknown; password?: unknown };
    // Sin distinguir mayúsculas ni espacios: el móvil pone «Juan» con mayúscula al escribirlo.
    const userMatches = typeof username === "string" && username.trim().toLowerCase() === config.username.toLowerCase();
    const passwordMatches =
      typeof password === "string" && verifyPassword(password, userMatches ? config.passwordHash : DECOY_HASH);
    if (!userMatches || !passwordMatches) {
      reply.code(401).send({ error: "Usuario o contraseña incorrectos" });
      return;
    }
    reply.send({ token: createSessionToken(config.sessionSecret, config.username) });
  });

  app.addHook("onRequest", async (request, reply) => {
    if (request.method === "OPTIONS" || PUBLIC_PATHS.has(request.url.split("?")[0])) return;
    const header = request.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const session = token ? verifySessionToken(token, config.sessionSecret) : null;
    // Un token de otra cuenta (si alguien cambia el usuario del .env) deja de valer.
    if (!session || session.userId !== config.username) {
      reply.code(401).send({ error: "Tienes que iniciar sesión" });
    }
  });
}
