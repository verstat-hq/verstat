import { requirePermission, type ServerDb, validate } from "@verstat/server";
import { Hono } from "hono";
import { serviceModel } from "../../contract/samples/service-model";
import type { PersonEnv } from "./guard";
import { ServicesService } from "./services-service";

const canManage = requirePermission("services.manage");

export const servicesRoutes = (db: ServerDb) =>
	new Hono<PersonEnv>()
		.get("/", async (c) => c.json(await new ServicesService(db).list(c.get("person")), 200))
		.get("/:id", async (c) =>
			c.json(await new ServicesService(db).getById(c.get("person"), c.req.param("id")), 200),
		)
		.post("/", canManage, validate("json", serviceModel.createSchema), async (c) =>
			c.json(await new ServicesService(db).create(c.get("person"), c.req.valid("json")), 201),
		)
		.patch("/:id", canManage, validate("json", serviceModel.patchSchema), async (c) => {
			const changed = c.req.valid("json");
			const service = new ServicesService(db);
			return c.json(await service.patch(c.get("person"), c.req.param("id"), changed), 200);
		})
		.delete("/:id", canManage, async (c) =>
			c.json(await new ServicesService(db).delete(c.get("person"), c.req.param("id")), 200),
		);
