import { type AnyModel, type ApiResponse, defineModel, SyncKind } from "@verstat/contract";
import {
	BaseRepository,
	BaseService,
	collectionRoute,
	createApi,
	type ServerDb,
	sharedRows,
	validate,
} from "@verstat/server";
import { createdAt, id, updatedAt } from "@verstat/server/columns";
import { pgTable, text } from "drizzle-orm/pg-core";
import { Hono } from "hono";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { createIdentityStand, type IdentityStand } from "../test/identity-stand.js";
import { createAuth } from "./create-auth.js";
import type { SessionVariables } from "./env.js";
import { type PersonalOwner, personalRows } from "./personal-rows.js";

/**
 * A project with sign-in alone, and no companies or workspaces: the notes are seen by their owner,
 * the plants by everybody who has signed in.
 *
 * What is checked is the design as a whole: such a project needs no other table and no other guard,
 * and writes no workaround.
 */
const notes = pgTable("notes", {
	id: id(),
	userId: text("user_id").notNull(),
	name: text("name").notNull(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});
const plants = pgTable("plants", {
	id: id(),
	name: text("name").notNull(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

const fields = { name: z.string().min(1) };
const noteModel = defineModel({ name: "notes", fields, sync: { kind: SyncKind.Catalog } });
const plantModel = defineModel({ name: "plants", fields, sync: { kind: SyncKind.Catalog } });

interface Item {
	id: string;
	name: string;
}

class ItemsService<TOwner> extends BaseService<
	Item,
	Item,
	{ name: string },
	{ name?: string },
	unknown,
	TOwner
> {
	protected toEntity(row: Item): Item {
		return { id: row.id, name: row.name };
	}
}

interface AppEnv {
	Variables: SessionVariables;
}

function buildApp(db: ServerDb) {
	const getDb = (): ServerDb => db;
	const notesService = () =>
		new ItemsService<PersonalOwner>(
			new BaseRepository(db, notes, personalRows(notes.userId), notes.id),
			db,
			noteModel as AnyModel,
		);
	const plantsService = () =>
		new ItemsService<void>(
			new BaseRepository(db, plants, sharedRows, plants.id),
			db,
			plantModel as AnyModel,
		);

	const notesRoutes = new Hono<AppEnv>()
		.get("/", async (c) => c.json(await notesService().list({ userId: c.get("userId") }), 200))
		.post("/", validate("json", noteModel.createSchema), async (c) =>
			c.json(await notesService().create({ userId: c.get("userId") }, c.req.valid("json")), 201),
		);
	const plantsRoutes = new Hono<AppEnv>()
		.get("/", async (c) => c.json(await plantsService().list(), 200))
		.post("/", validate("json", plantModel.createSchema), async (c) =>
			c.json(await plantsService().create(undefined, c.req.valid("json")), 201),
		);

	return createApi({ trustedOrigins: [], auth: createAuth({ getDb }) })
		.route(collectionRoute("/api", noteModel), notesRoutes)
		.route(collectionRoute("/api", plantModel), plantsRoutes);
}

describe("sign-in alone", () => {
	let stand: IdentityStand;
	let app: ReturnType<typeof buildApp>;

	beforeAll(async () => {
		stand = await createIdentityStand();
		await stand.raw(`CREATE TABLE notes (
			id TEXT PRIMARY KEY,
			user_id TEXT NOT NULL REFERENCES users(id),
			name TEXT NOT NULL,
			created_at TIMESTAMPTZ(3) NOT NULL,
			updated_at TIMESTAMPTZ(3) NOT NULL
		)`);
		await stand.raw(`CREATE TABLE plants (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			created_at TIMESTAMPTZ(3) NOT NULL,
			updated_at TIMESTAMPTZ(3) NOT NULL
		)`);
		app = buildApp(stand.db);
	});

	afterAll(async () => {
		await stand?.dispose();
	});

	const send = (method: string, path: string, body?: unknown, cookie = "") =>
		app.request(path, {
			method,
			headers: { "content-type": "application/json", cookie },
			body: body === undefined ? null : JSON.stringify(body),
		});

	/** Registers a person, and gives the cookie of their session. */
	async function register(name: string): Promise<string> {
		const response = await send("POST", "/api/auth/register", {
			email: `${name}@stand.test`,
			password: "stand-pass-1",
		});
		expect(response.status).toBe(201);
		return response.headers.get("set-cookie")?.split(";")[0] ?? "";
	}

	async function names(path: string, cookie: string): Promise<string[]> {
		const { data } = (await (await send("GET", path, undefined, cookie)).json()) as ApiResponse<
			Item[]
		>;
		return data.map((item) => item.name);
	}

	it("the owner sees what is personal, everybody signed in what is shared, and nobody else anything: 401", async () => {
		const olena = await register("olena");
		const petro = await register("petro");
		await send("POST", "/api/notes", { name: "personal" }, olena);
		await send("POST", "/api/plants", { name: "shared" }, olena);

		expect(await names("/api/notes", olena)).toEqual(["personal"]);
		expect(await names("/api/notes", petro)).toEqual([]);
		expect(await names("/api/plants", petro)).toEqual(["shared"]);

		expect((await send("GET", "/api/notes")).status).toBe(401);
		expect((await send("GET", "/api/plants")).status).toBe(401);
		expect((await send("GET", "/api/auth/me")).status).toBe(401);
	});

	it("the database has the tables of sign-in and of the project, and no others", async () => {
		const tables = await stand.raw<{ name: string }>(
			"SELECT table_name AS name FROM information_schema.tables WHERE table_schema = current_schema() ORDER BY 1",
		);

		expect(tables.map((table) => table.name)).toEqual([
			"notes",
			"plants",
			"sessions",
			"user_identities",
			"users",
		]);
	});
});
