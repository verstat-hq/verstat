import { Client } from "pg";
import { TEST_DATABASE } from "./connection.js";

/** Where the database is, without the name and the password that a connection string may hold. */
function placeOf(connectionString: string): string {
	try {
		const { host, pathname } = new URL(connectionString);
		return `${host}${pathname}`;
	} catch {
		return "the address in TEST_DATABASE_URL, which isn't a URL";
	}
}

/** What went wrong: a refused connection comes as several errors with no message of its own. */
function reasonOf(error: unknown): string {
	const { message, code } = error as { message?: string; code?: string };
	return message || code || String(error);
}

/** Runs once before the tests: without a database they fail at once, and say what is missing. */
export default async function requireDatabase(): Promise<void> {
	const client = new Client({ connectionString: TEST_DATABASE, connectionTimeoutMillis: 10_000 });
	try {
		await client.connect();
	} catch (error) {
		throw new Error(
			`The tests of @verstat/server need a PostgreSQL, and can't connect to the one at ${placeOf(TEST_DATABASE)} (${reasonOf(error)}). ` +
				"Start it, or name another by TEST_DATABASE_URL, such as postgres://localhost:5432/postgres.",
		);
	}
	await client.end();
}
