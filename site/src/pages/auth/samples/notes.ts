import { users } from "@verstat/auth/schema";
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
