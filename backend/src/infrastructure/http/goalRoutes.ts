import type { FastifyInstance } from "fastify";
import type { GoalService } from "../../application/goals.js";

type IdParams = { Params: { id: string } };

/** Rutas REST de objetivos, apuntes y tareas. Los errores de dominio los traduce `server.ts`. */
export function registerGoalRoutes(app: FastifyInstance, goals: GoalService): void {
  app.get("/goals", () => goals.list());
  app.post("/goals", async (request, reply) => reply.code(201).send(await goals.create(request.body)));
  app.put<IdParams>("/goals/:id", (request) => goals.update(request.params.id, request.body));
  app.delete<IdParams>("/goals/:id", async (request, reply) => {
    await goals.remove(request.params.id);
    reply.code(204).send();
  });

  app.post<IdParams>("/goals/:id/check-ins", async (request, reply) =>
    reply.code(201).send(await goals.addCheckIn(request.params.id, request.body)),
  );
  app.delete<IdParams>("/check-ins/:id", async (request, reply) => {
    await goals.removeCheckIn(request.params.id);
    reply.code(204).send();
  });

  app.post<IdParams>("/goals/:id/tasks", async (request, reply) =>
    reply.code(201).send(await goals.addTask(request.params.id, request.body)),
  );
  app.put<IdParams & { Body: { done?: unknown } }>("/tasks/:id", (request) =>
    goals.setTaskDone(request.params.id, request.body?.done),
  );
  app.delete<IdParams>("/tasks/:id", async (request, reply) => {
    await goals.removeTask(request.params.id);
    reply.code(204).send();
  });
}
