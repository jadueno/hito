import type { FastifyInstance } from "fastify";
import type { AreaService } from "../../application/areas.js";

/** El color de cada área: la lista entera y el cambio de uno. */
export function registerAreaRoutes(app: FastifyInstance, areas: AreaService): void {
  app.get("/areas", () => areas.listColors());
  app.put<{ Params: { area: string } }>("/areas/:area", (request) => areas.setColor(request.params.area, request.body));
}
