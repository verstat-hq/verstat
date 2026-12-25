/**
 * Sign-in in play, for the samples beside this file: the name in the cookie is the person. How a
 * project knows its people is its own matter, so the pages don't show this file.
 */

export interface Session {
	userId: string;
	permissions: string[];
}

const SESSIONS: Readonly<Record<string, Session>> = {
	"session=manager": { userId: "manager", permissions: ["services.manage"] },
	"session=visitor": { userId: "visitor", permissions: [] },
};

export async function sessionOf(cookie: string | undefined): Promise<Session | undefined> {
	return cookie === undefined ? undefined : SESSIONS[cookie];
}
