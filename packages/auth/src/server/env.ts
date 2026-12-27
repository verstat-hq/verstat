/** What the guard of sign-in puts into the context of a request: who carries it out. */
export interface SessionVariables {
	userId: string;
	sessionId: string;
}

/**
 * The environment of Hono by which the routes and the guard of sign-in are typed. A project that puts
 * something of its own into the context adds `SessionVariables` to its variables.
 */
export interface AuthEnv {
	Variables: SessionVariables;
}
