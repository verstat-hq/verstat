import{Cr as e,t,u as n,ur as r}from"./index-3IeczGmI.js";import{t as i}from"./ArticleLinks-CVsQhc9J.js";import{n as a,r as o,t as s}from"./Prose-D-ZCaox1.js";import{t as c}from"./CodeBlock-C9yvYZUT.js";import{t as l}from"./ExternalLink-B3RJ9Dcn.js";import{t as u}from"./ProseList-CGqcGxNW.js";import{t as d}from"./UnpublishedNote-DuWssJjR.js";var f=`import { createAuth } from "@verstat/auth/server";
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
`,p=`import { users } from "@verstat/auth/schema";
import { type AuthEnv, type PersonalOwner, personalRows } from "@verstat/auth/server";
import { BaseRepository, BaseService, type ServerDb } from "@verstat/server";
import { createdAt, id, updatedAt } from "@verstat/server/columns";
import { toIsoDateTime } from "@verstat/values";
import { pgTable, text } from "drizzle-orm/pg-core";
import { Hono } from "hono";
import { type NewNote, type Note, noteModel } from "./note-model";

export const notes = pgTable("notes", {
	id: id(),
	userId: text("user_id")
		.notNull()
		.references(() => users.id, { onDelete: "cascade" }),
	title: text("title").notNull(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

type NoteRow = typeof notes.$inferSelect;

class NotesService extends BaseService<
	Note,
	NoteRow,
	NewNote,
	Partial<NewNote>,
	unknown,
	PersonalOwner
> {
	constructor(db: ServerDb) {
		super(new BaseRepository(db, notes, personalRows(notes.userId), notes.id), db, noteModel);
	}

	protected toEntity({ userId: _userId, ...note }: NoteRow): Note {
		return {
			...note,
			createdAt: toIsoDateTime(note.createdAt.toISOString()),
			updatedAt: toIsoDateTime(note.updatedAt.toISOString()),
		};
	}
}

export const notesRoutes = (db: ServerDb) =>
	new Hono<AuthEnv>().get("/", async (c) =>
		c.json(await new NotesService(db).list({ userId: c.get("userId") }), 200),
	);
`,m=e();function h(){let{t:e}=r(`authServer`);return(0,m.jsxs)(o,{title:e(`server.title`),lead:e(`server.lead`),children:[(0,m.jsx)(d,{packageName:`auth`}),(0,m.jsxs)(a,{title:e(`server.takes.title`),children:[(0,m.jsx)(u,{items:[e(`server.takes.signIn`),e(`server.takes.session`),e(`server.takes.signOut`),e(`server.takes.password`)]}),(0,m.jsx)(s,{text:e(`server.takes.not`)})]}),(0,m.jsxs)(a,{title:e(`server.application.title`),children:[(0,m.jsx)(s,{text:e(`server.application.lead`)}),(0,m.jsx)(c,{code:f.trimEnd()}),(0,m.jsx)(u,{items:[e(`server.application.closed`),e(`server.application.changed`),e(`server.application.first`)]})]}),(0,m.jsxs)(a,{title:e(`server.own.title`),children:[(0,m.jsx)(s,{text:e(`server.own.lead`)}),(0,m.jsx)(c,{code:p.trimEnd()}),(0,m.jsx)(s,{text:e(`server.own.shared`)})]}),(0,m.jsx)(a,{title:e(`server.project.title`),children:(0,m.jsx)(u,{items:[e(`server.project.migration`),e(`server.project.about`),e(`server.project.registration`)]})}),(0,m.jsxs)(a,{title:e(`server.next.title`),children:[(0,m.jsx)(i,{links:[{to:`/auth/session`,label:e(`server.next.session`)},{to:`/auth/screens`,label:e(`server.next.screens`)},{to:`/server/routes`,label:e(`server.next.routes`)},{to:`/server/layers`,label:e(`server.next.layers`)}]}),(0,m.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,m.jsx)(`li`,{children:(0,m.jsx)(l,{href:n(`packages/auth/docs/server.md`),children:(0,m.jsx)(t,{text:e(`server.next.document`)})})})})]})]})}export{h as default};