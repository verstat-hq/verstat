import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The runner of migrations: it applies the `.sql` files of a directory in the order of their names,
// and keeps a ledger of what is applied in the table `schema_migrations`.
//
// The directory belongs to the application: each has a database of its own, and a row of numbers of
// its own. It is a parameter and is never guessed: a wrong directory applies the wrong thing, and
// says nothing.
//
// A migration that has been applied isn't edited: the database wouldn't get the change, and nobody
// would hear of it. So the ledger keeps a fingerprint of each file, and the runner stops when it
// has changed. What is guarded is the SQL, and not the file: the reasons for a table are written in
// the comments of its migration, and they are reworded long after it was applied. A fingerprint of
// the whole file would raise the alarm at a deployment, over a change that touches no table.
//
// So there are two. `sql_checksum`, taken without the comments, is the guard. `checksum`, of the
// whole file, only tells that the words have changed: the runner brings it up to date and says so.

/** The ledger. A test that compares the database with the schema of the code leaves it out. */
const LEDGER = "schema_migrations";

export interface Migration {
	name: string;
	sql: string;
	/** The fingerprint of the whole file: it informs, and guards nothing. */
	checksum: string;
	/** The fingerprint of the file without its comments: this one is the guard. */
	sqlChecksum: string;
}

/**
 * The little that the runner needs of a driver. `query` of a `pg.Client` and of a `pg.PoolClient`
 * fits, and that of a `Pool` **doesn't**: a migration runs in a transaction, and a transaction lives
 * on one connection.
 */
export type SingleConnectionQuery = (
	sql: string,
	params?: unknown[],
) => Promise<{ rows: Record<string, unknown>[] }>;

/** What a run has done: what it applied, and whose fingerprint of the file it brought up to date. */
export interface MigrationRun {
	applied: string[];
	refreshed: string[];
}

const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");

/**
 * Takes out the comments and the empty lines: what is left gives the fingerprint that guards.
 *
 * **It also refuses a comment after code on the same line.** That isn't a matter of style. To allow
 * `status TEXT NOT NULL, -- no default yet` is to cut off the end of a line; a mistake in that
 * cutting would take a piece of SQL with it, and the guard would go blind in silence. The refusal
 * names the file and the line.
 *
 * The text is read by characters, and a literal is followed: `--` inside `'…'` isn't a comment. The
 * content of a comment is skipped, or an apostrophe in it, as in "it's", would open a literal that
 * isn't there, up to the end of the file.
 */
export function stripComments(name: string, sql: string): string {
	const kept: string[] = [];
	let line = "";
	let lineNo = 1;
	let inLiteral = false;

	for (let i = 0; i < sql.length; i++) {
		const char = sql[i];

		if (char === "\n") {
			if (line.trim() !== "") kept.push(line.trimEnd());
			line = "";
			lineNo++;
			continue;
		}

		if (!inLiteral && char === "-" && sql[i + 1] === "-") {
			if (line.trim() !== "") {
				throw new Error(
					`${name}, line ${lineNo}: a comment after code on the same line. ` +
						"A comment has to take a whole line: by that the runner tells a change of the schema " +
						"from a change of the words.",
				);
			}
			while (i < sql.length && sql[i] !== "\n") i++;
			i--; // the next step reads the `\n`, and closes the line
			continue;
		}

		if (char === "'") inLiteral = !inLiteral;
		line += char;
	}
	if (line.trim() !== "") kept.push(line.trimEnd());

	return kept.join("\n");
}

/**
 * The migrations of a directory, in the order of their names: the number at the start of a name is
 * its place in the queue. They are read from the directory and not listed in the code, where a line
 * forgotten would leave a database without a table.
 */
export function readMigrations(dir: string): Migration[] {
	return readdirSync(dir)
		.filter((name) => name.endsWith(".sql"))
		.sort()
		.map((name) => {
			const sql = readFileSync(join(dir, name), "utf8");
			return {
				name,
				sql,
				checksum: sha256(sql),
				sqlChecksum: sha256(stripComments(name, sql)),
			};
		});
}

interface LedgerRow {
	checksum: string;
	sqlChecksum: string;
}

/** Makes the ledger, if there is none yet, and reads what is applied. */
async function readLedger(query: SingleConnectionQuery): Promise<Map<string, LedgerRow>> {
	// The database sets `applied_at` and not the application, unlike in every other table: the ledger
	// tells of the database itself, by the clock of the server the migrations went to.
	await query(`CREATE TABLE IF NOT EXISTS ${LEDGER} (
		name TEXT PRIMARY KEY,
		checksum TEXT NOT NULL,
		sql_checksum TEXT NOT NULL,
		applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
	)`);

	const { rows } = await query(`SELECT name, checksum, sql_checksum FROM ${LEDGER}`);
	return new Map(
		rows.map((row) => [
			String(row.name),
			{ checksum: String(row.checksum), sqlChecksum: String(row.sql_checksum) },
		]),
	);
}

/**
 * Applies the migrations of `dir` that aren't applied yet, in order. An empty `applied` means that
 * the database is up to date, so a second run changes nothing.
 *
 * A file is sent whole: PostgreSQL takes many statements at once, and to split them by `;` is to
 * break on the first literal that has one.
 */
export async function applyMigrations(
	query: SingleConnectionQuery,
	dir: string,
): Promise<MigrationRun> {
	const migrations = readMigrations(dir);
	const ledger = await readLedger(query);

	const applied: string[] = [];
	const refreshed: string[] = [];

	for (const migration of migrations) {
		const known = ledger.get(migration.name);

		if (known !== undefined) {
			if (known.sqlChecksum !== migration.sqlChecksum) {
				throw new Error(
					`The migration ${migration.name} is applied already, but its SQL has changed. ` +
						"What is applied isn't rewritten: add a new migration, or make an empty database for " +
						"development anew.",
				);
			}
			// The same SQL in another file: only the comments were changed. That says nothing of the
			// schema, so there is nothing to stop a person for.
			if (known.checksum !== migration.checksum) {
				await query(`UPDATE ${LEDGER} SET checksum = $1 WHERE name = $2`, [
					migration.checksum,
					migration.name,
				]);
				refreshed.push(migration.name);
			}
			continue;
		}

		// A transaction for each file: DDL of PostgreSQL is transactional, so a migration that failed
		// leaves no half of its tables behind.
		await query("BEGIN");
		try {
			await query(migration.sql);
			await query(`INSERT INTO ${LEDGER} (name, checksum, sql_checksum) VALUES ($1, $2, $3)`, [
				migration.name,
				migration.checksum,
				migration.sqlChecksum,
			]);
			await query("COMMIT");
		} catch (error) {
			await query("ROLLBACK");
			throw error;
		}
		applied.push(migration.name);
	}

	return { applied, refreshed };
}
