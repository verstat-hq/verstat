import{Cr as e,l as t,t as n,u as r,ur as i}from"./index-3IeczGmI.js";import{t as a}from"./ArticleLinks-CVsQhc9J.js";import{n as o,r as s,t as c}from"./Prose-D-ZCaox1.js";import{t as l}from"./CodeBlock-C9yvYZUT.js";import{t as u}from"./ExternalLink-B3RJ9Dcn.js";import{t as d}from"./ProseList-CGqcGxNW.js";import{t as f}from"./UnpublishedNote-DuWssJjR.js";var p=`import { collectionRoute, createApi, type ServerDb } from "@verstat/server";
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
`,m=`import { ErrorCode } from "@verstat/contract";
import { AppError } from "@verstat/server";
import { createMiddleware } from "hono/factory";
import type { Person } from "./owners";
import { sessionOf } from "./sessions";

export interface PersonEnv {
	Variables: { person: Person; permissions: string[] };
}

/** Lets in whoever is signed in, and tells the routes who it is and what they may do. */
export const guard = createMiddleware<PersonEnv>(async (c, next) => {
	const session = await sessionOf(c.req.header("cookie"));
	if (!session) throw new AppError(ErrorCode.Unauthorized, 401);

	c.set("person", { userId: session.userId });
	c.set("permissions", session.permissions);
	await next();
});
`,h=`import { requirePermission, type ServerDb, validate } from "@verstat/server";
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
`,g=e();function _(){let{t:e}=i(`serverRoutes`);return(0,g.jsxs)(s,{title:e(`routes.title`),lead:e(`routes.lead`),children:[(0,g.jsx)(f,{packageName:`server`}),(0,g.jsxs)(o,{title:e(`routes.frame.title`),children:[(0,g.jsx)(c,{text:e(`routes.frame.lead`)}),(0,g.jsx)(l,{code:p.trimEnd()}),(0,g.jsx)(d,{items:[e(`routes.frame.closed`),e(`routes.frame.open`),e(`routes.frame.none`),e(`routes.frame.type`)]})]}),(0,g.jsxs)(o,{title:e(`routes.signIn.title`),children:[(0,g.jsx)(c,{text:e(`routes.signIn.lead`)}),(0,g.jsx)(l,{code:m.trimEnd()}),(0,g.jsx)(c,{text:e(`routes.signIn.permissions`)})]}),(0,g.jsxs)(o,{title:e(`routes.resource.title`),children:[(0,g.jsx)(c,{text:e(`routes.resource.lead`)}),(0,g.jsx)(l,{code:h.trimEnd()}),(0,g.jsx)(d,{items:[e(`routes.resource.list`),e(`routes.resource.update`),e(`routes.resource.address`),e(`routes.resource.each`)]})]}),(0,g.jsxs)(o,{title:e(`routes.chain.title`),children:[(0,g.jsx)(d,{ordered:!0,items:[e(`routes.chain.cors`),e(`routes.chain.site`),e(`routes.chain.session`),e(`routes.chain.permission`),e(`routes.chain.validation`)]}),(0,g.jsx)(c,{text:e(`routes.chain.who`)})]}),(0,g.jsxs)(o,{title:e(`routes.answer.title`),children:[(0,g.jsx)(c,{text:e(`routes.answer.ok`)}),(0,g.jsx)(c,{text:e(`routes.answer.error`)})]}),(0,g.jsxs)(o,{title:e(`routes.next.title`),children:[(0,g.jsx)(a,{links:[...t(`auth`)?[{to:`/auth/server`,label:e(`routes.next.signIn`)}]:[],{to:`/server/layers`,label:e(`routes.next.layers`)},{to:`/contract/errors`,label:e(`routes.next.errors`)},{to:`/api-client/server`,label:e(`routes.next.client`)}]}),(0,g.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,g.jsx)(`li`,{children:(0,g.jsx)(u,{href:r(`packages/server/docs/api.md`),children:(0,g.jsx)(n,{text:e(`routes.next.document`)})})})})]})]})}export{_ as default};