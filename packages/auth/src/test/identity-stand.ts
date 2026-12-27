import { readFileSync } from "node:fs";
import { openSchemaStand, type SchemaStand } from "@verstat/server/testing";
import { TEST_DATABASE } from "./connection.js";

/**
 * The stand of the tables of sign-in — `users`, `user_identities`, `sessions` — on a real
 * PostgreSQL, in a schema of its own for a run.
 *
 * **The DDL is that of the pattern,** `migrations/0001_identity.sql`: the code is checked on the
 * schema that comes to projects, and not on a retelling of it.
 */
export interface IdentityStand extends SchemaStand {
	/** A user of its own for a test, so that the tests don't meet. */
	seedUser(): Promise<string>;
}

export async function createIdentityStand(): Promise<IdentityStand> {
	const identityDdl = readFileSync(
		new URL("../../migrations/0001_identity.sql", import.meta.url),
		"utf8",
	);
	const stand = await openSchemaStand(TEST_DATABASE, [identityDdl]);

	let counter = 0;
	async function seedUser(): Promise<string> {
		counter += 1;
		const id = `user-${counter}`;
		const now = new Date();
		await stand.raw(
			"INSERT INTO users (id, email, created_at, updated_at) VALUES ($1, $2, $3, $4)",
			[id, `user-${counter}@stand.test`, now, now],
		);
		return id;
	}

	return { ...stand, seedUser };
}
