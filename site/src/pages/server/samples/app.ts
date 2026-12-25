import { collectionRoute, createApi, type ServerDb } from "@verstat/server";
import { Hono } from "hono";
import { serviceModel } from "../../contract/samples/service-model";
import { guard } from "./guard";
import { servicesRoutes } from "./services-routes";

const healthRoutes = new Hono().get("/", (c) => c.json({ up: true }, 200));

export const createApp = (db: ServerDb) =>
	createApi({
		trustedOrigins: ["http://localhost:5173"],
		auth: { guard },
		open: ["/api/health"],
	})
		.route("/api/health", healthRoutes)
		.route(collectionRoute("/api", serviceModel), servicesRoutes(db));

export type AppType = ReturnType<typeof createApp>;
