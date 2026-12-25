import { ErrorCode } from "@verstat/contract";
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
