import{Jn as e,sr as t,t as n,u as r}from"./index-C93s8gDQ.js";import{t as i}from"./ArticleLinks-CZRI73Zu.js";import{n as a,r as o,t as s}from"./Prose-CJG1QdO9.js";import{t as c}from"./CodeBlock-CMYVUnjV.js";import{t as l}from"./ExternalLink-PeqzBtR1.js";import{t as u}from"./ProseList-Dk_wBOIe.js";import{t as d}from"./UnpublishedNote-BDNwoicU.js";var f=`import { collectionRoute, createApi, type ServerDb } from "@verstat/server";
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
`,p=`import { ErrorCode } from "@verstat/contract";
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
`,m=`import { requirePermission, type ServerDb, validate } from "@verstat/server";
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
`,h=t();function g(){let{t}=e(`serverRoutes`);return(0,h.jsxs)(o,{title:t(`routes.title`),lead:t(`routes.lead`),children:[(0,h.jsx)(d,{packageName:`server`}),(0,h.jsxs)(a,{title:t(`routes.frame.title`),children:[(0,h.jsx)(s,{text:t(`routes.frame.lead`)}),(0,h.jsx)(c,{code:f.trimEnd()}),(0,h.jsx)(u,{items:[t(`routes.frame.closed`),t(`routes.frame.open`),t(`routes.frame.none`),t(`routes.frame.type`)]})]}),(0,h.jsxs)(a,{title:t(`routes.signIn.title`),children:[(0,h.jsx)(s,{text:t(`routes.signIn.lead`)}),(0,h.jsx)(c,{code:p.trimEnd()}),(0,h.jsx)(s,{text:t(`routes.signIn.permissions`)})]}),(0,h.jsxs)(a,{title:t(`routes.resource.title`),children:[(0,h.jsx)(s,{text:t(`routes.resource.lead`)}),(0,h.jsx)(c,{code:m.trimEnd()}),(0,h.jsx)(u,{items:[t(`routes.resource.list`),t(`routes.resource.update`),t(`routes.resource.address`),t(`routes.resource.each`)]})]}),(0,h.jsxs)(a,{title:t(`routes.chain.title`),children:[(0,h.jsx)(u,{ordered:!0,items:[t(`routes.chain.cors`),t(`routes.chain.site`),t(`routes.chain.session`),t(`routes.chain.permission`),t(`routes.chain.validation`)]}),(0,h.jsx)(s,{text:t(`routes.chain.who`)})]}),(0,h.jsxs)(a,{title:t(`routes.answer.title`),children:[(0,h.jsx)(s,{text:t(`routes.answer.ok`)}),(0,h.jsx)(s,{text:t(`routes.answer.error`)})]}),(0,h.jsxs)(a,{title:t(`routes.next.title`),children:[(0,h.jsx)(i,{links:[{to:`/server/layers`,label:t(`routes.next.layers`)},{to:`/contract/errors`,label:t(`routes.next.errors`)},{to:`/api-client/server`,label:t(`routes.next.client`)}]}),(0,h.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,h.jsx)(`li`,{children:(0,h.jsx)(l,{href:r(`packages/server/docs/api.md`),children:(0,h.jsx)(n,{text:t(`routes.next.document`)})})})})]})]})}export{g as default};