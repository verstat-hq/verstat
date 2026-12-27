import type { ServerDb } from "@verstat/server";

/** What another part of a project closes when a password is changed. On the site there is nothing. */
export async function revokeKeys(_db: ServerDb, _userId: string): Promise<void> {}
