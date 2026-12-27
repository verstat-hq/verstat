import { createAuth } from "@verstat/auth/server";
import { createApi, type ServerDb } from "@verstat/server";
import { Hono } from "hono";
import { revokeKeys } from "./keys";
import { notesRoutes } from "./notes";

const healthRoutes = new Hono().get("/", (c) => c.json({ up: true }, 200));

export const createApp = (db: ServerDb) =>
	createApi({
		trustedOrigins: ["http://localhost:5173"],
		auth: createAuth({
			getDb: () => db,
			onPasswordChanged: ({ db, userId }) => revokeKeys(db, userId),
		}),
		open: ["/api/health"],
	})
		.route("/api/health", healthRoutes)
		.route("/api/notes", notesRoutes(db));

export type AppType = ReturnType<typeof createApp>;
