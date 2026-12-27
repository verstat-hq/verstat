---
type: guide
description: Sign-in on a server, by createAuth of @verstat/auth/server — its routes and what they answer, the guard and the addresses open without it, the user in the context of a request, the person's own records by personalRows, data about a user beside the table of users, the administrator of the platform, what to do when a password is changed, registration closed by the project, the cookie, one site for the front end and the API, a server behind a proxy, the limit of attempts at a password, and what is known to be weak. Read before you add sign-in to a server, write a route that needs the user, or open an address to everybody.
related: [node_modules/@verstat/auth/docs/auth.md, node_modules/@verstat/auth/docs/install.md, node_modules/@verstat/server/docs/api.md, node_modules/@verstat/server/docs/owner.md, node_modules/@verstat/server/docs/access.md]
---

# Sign-in on a server

`createAuth` gives `createApi` both things it asks for in `auth`: the routes of sign-in, and the guard that stands on everything else.

```ts
createApi({
	trustedOrigins: ["http://localhost:5173"],
	auth: createAuth({ getDb: () => db, cookieName: "acme_session" }),
	open: ["/api/health", "/api/schedule/*"],
});
```

- **`getDb`** gives the database by the context of a request, `DbResolver`. A server with one connection gives always the same.
- **`cookieName`** is the name of the cookie, `session` by default. Give the project a name of its own: `localhost` is one for every project of a machine, and two of them with one name sign each other out.
- **`onPasswordChanged`** closes what else was opened under the old password: below, "When a password is changed".

Don't write a guard of your own beside it, and don't put it on the routes one by one: `createApi` puts it on the whole of `/api`.

## An address without sign-in

Whatever is under `/api` is closed, and a line in `open` is what opens it: one address, `"/api/health"`, or all under one, `"/api/schedule/*"`. A new public page, a webhook of a foreign service or a check of health answers 401 until it is named there. The routes of sign-in are open by themselves: don't name them.

A route that is open and still wants to know the user checks nothing by itself: the guard doesn't stand there, so there is no `userId` in the context, whatever the types say. `requireSignedIn` turns that into a 401. Put it on a group of routes that can't work without a user, if a project may mount them where the guard isn't.

## The routes

| Address | What it takes | What it gives |
|---|---|---|
| `POST /api/auth/register` | `email`, `password` | the user, 201 |
| `POST /api/auth/login` | `email`, `password` | the user |
| `POST /api/auth/logout` | nothing | `{ success: true }`, without a session too |
| `GET /api/auth/me` | nothing | the user, or a 401 |
| `PATCH /api/auth/profile` | `name` | the user |
| `POST /api/auth/change-password` | `currentPassword`, `newPassword`, `options` | `{ success: true }` |

The answers have the form of the contract, `{ data, meta }`, and the user is an `AuthUser`. `AuthErrorCode` has the refusals of its own: `INVALID_CREDENTIALS`, 401, for a wrong email and a wrong password alike, so that nobody learns which emails are here, and for a wrong current password; `EMAIL_TAKEN`, 409. The rest are those of the contract: `VALIDATION_ERROR`, `UNAUTHORIZED`, `RATE_LIMITED`.

## The user in a request

The guard puts `userId` and `sessionId` into the context. A route that reads them names the type, `AuthEnv`; a project with something of its own in the context adds `SessionVariables` to it:

```ts
interface AppEnv {
	Variables: SessionVariables & { permissions: string[] };
}
```

Take the user from the context, and never from the body or the address: those a person writes themselves.

### Their own records

`personalRows` makes a repository keep to the records of the person who has signed in. Its argument is the column with the user, which has to be named `userId` in the table of Drizzle:

```ts
export const notesRoutes = (db: ServerDb) => {
	const service = new NotesService(db); // over new BaseRepository(db, notes, personalRows(notes.userId), notes.id)
	return new Hono<AuthEnv>().get("/", async (c) =>
		c.json(await service.list({ userId: c.get("userId") }), 200),
	);
};
```

A query of your own, past the repository, has to put `personalRows(notes.userId).visible({ userId })` into its conditions itself. A front end reads such records at an address that names nobody, `personalPlace`: `node_modules/@verstat/auth/docs/session.md`.

### More about a user

Don't add columns to `users`, `user_identities` and `sessions`: their tables come from the package, and the next version of it changes them by its own upgrade note. What the project knows of a person — a phone, a position, the settings of a screen — goes into a table of the project, with a reference to `users`:

```ts
export const userSettings = pgTable("user_settings", {
	userId: text("user_id")
		.primaryKey()
		.references(() => users.id, { onDelete: "cascade" }),
	pageSize: integer("page_size").notNull().default(20),
});
```

## The administrator of the platform

A user has one flag, `isPlatformAdmin`. It is for the work over the project as a whole, such as a catalog that everybody shares. It isn't a role, and says nothing of what a person may do inside a company or a workspace.

**The first person who registers in an empty table gets it.** So register the owner of the project before the server is open to anybody. Nobody gets the flag later by a route: set it in the database.

`requirePlatformAdmin` lets in only those who have it, and stands after the guard:

```ts
new Hono<AuthEnv>().post(
	"/",
	requirePlatformAdmin((_c, userId) => isPlatformAdmin(db, userId)),
	validate("json", plantModel.createSchema),
	addPlant,
);
```

The question is asked at every request, so a flag taken away stops working at once.

## When a password is changed

Every other session of the person ends, and the one they are in stays: a password is changed because of a leak too. If other parts of the project open an access by the account — a key of an API, a connected assistant — they have to close it at the same moment, and `onPasswordChanged` is the place:

```ts
createAuth({
	getDb: () => db,
	onPasswordChanged: async ({ db, userId, options }) => {
		if (options.keepKeys !== true) await revokeKeys(db, userId);
	},
});
```

- It is called after the other sessions are revoked, and the answer waits for it. **When it throws, the whole request is a failure:** the password is changed by then, and the person is told that something went wrong, which is true, as somebody else's access may still be open.
- `options` are what the person has answered on the screen, and the package doesn't look into them: they come from a browser, so check them. How the screen asks: `node_modules/@verstat/auth/docs/screens.md`.
- What is dangerous to leave has to be closed without an answer: take a missing one for "close".

## Registration

It is open to everybody who reaches the server, and the package has no setting for it. In a project for certain people, where a stranger who has registered would already see something, close the route before the routes of sign-in:

```ts
const auth = createAuth({ getDb: () => db });
const routes = new Hono<AuthEnv>()
	.post("/register", (c) =>
		c.json({ error: { code: ErrorCode.Forbidden, message: "Registration is closed" } }, 403),
	)
	.route("/", auth.routes);

createApi({ trustedOrigins, auth: { ...auth, routes } });
```

Then take `register` out of the port, and the screen offers no registration: `node_modules/@verstat/auth/docs/session-port.md`. Hiding it on the screen alone closes nothing. How people get in then — by an invitation, or registered by the owner — is for the project to write.

## The cookie and the session

A session lives 30 days from the last visit: the guard moves the term, no more often than once a day, in the database and in the browser. The database has only the fingerprint of the token, so its dump lets nobody in.

Over HTTPS the name gets the prefix `__Host-`, and the cookie belongs to the one host that set it: a neighboring subdomain can neither read nor plant it. It follows that:

- **the front end and the API stand on one site:** on one host, or on subdomains of one domain, with the address of the front end in `trustedOrigins`. A browser doesn't send the cookie from another domain;
- one sign-in for several subdomains, each with a server of its own, can't be made of this cookie.

## Behind a proxy

```ts
configureServer({ trustProxy: true });
```

Call it before the application is made, and only where the proxy sets `X-Forwarded-Proto` and `X-Forwarded-For` itself: `node_modules/@verstat/server/docs/api.md`. Sign-in needs it twice:

- **the cookie.** The proxy goes to the process over `http`. Without the setting the cookie goes out without `Secure` and without the prefix, and nothing fails;
- **the limit of attempts,** below.

## The limit of attempts at a password

Signing in, registering and changing the password have one count for an address of a client: 20 in 10 minutes, and then a 429 with `Retry-After`. It is in the memory of the process: a restart clears it, and several processes count each for itself.

**Without `trustProxy` the server doesn't know the addresses, and all people share one count.** A server that faces the network with no proxy before it can so refuse everybody after 20 attempts of one stranger: put a proxy before it. The automatic tests of a project run into the limit too: make an application anew for each, as the count lives in it.

## What is known to be weak

Tell the user when their project is one where it matters:

- the hash of a password is PBKDF2 with SHA-256 and 100 000 iterations, fewer than is advised today. The way it was made is written in the hash, so a stronger one can take its place later, at the next signing in of each person;
- a new password isn't checked against the known leaked ones: only its length is, from `PASSWORD_MIN_LENGTH`, 8, to `PASSWORD_MAX_LENGTH`, 128;
- there is no limit of attempts for an account, only for an address: a guessing from many addresses isn't held back;
- a registration tells that an email is taken.

## A guard of your own

`SessionStore` gives out, checks, prolongs and revokes sessions, and `createSessionCookie` reads and sets the cookie. They are for what `createAuth` doesn't cover, such as a page outside `/api` that needs the user. When `validate` says `isRenewed`, set the cookie again, or it runs out in the browser at the old term, `SESSION_TTL_MS` after the signing in. Under `/api` take the guard that is there.
