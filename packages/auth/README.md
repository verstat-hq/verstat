# @verstat/auth

Sign-in for a project on the [Verstat](https://github.com/verstat-hq/verstat) framework: people register, sign in by an email and a password, and have an account. Both sides are here, the server and the front end, and a project takes one of them or both.

- `@verstat/auth/server` — `createAuth` gives `createApi` of `@verstat/server` the routes of sign-in and the guard on everything else. A session is a cookie with a record in PostgreSQL. `personalRows` keeps a person to their own records.
- `@verstat/auth/schema` — the tables of users, their ways to sign in and their sessions, for the schema of the project, with the pattern of their migration.
- `@verstat/auth/client` — who has signed in, on a front end. A server that doesn't answer isn't "nobody has signed in", and a session that has ended leads to the screen of sign-in, with the reason. A foreign server is plugged in by a port, `SessionPort`.
- `@verstat/auth/screens` — signing in and registering, the account, and the tile of the user, on `@verstat/ui`, in Ukrainian, English and Russian.

It answers who has come, and not what they may do: it knows nothing of tenants, roles and permissions, and needs none of them. It doesn't restore a forgotten password, confirm an address or sign in through another service.

```ts
import { createAuth } from "@verstat/auth/server";
import { createApi, type ServerDb } from "@verstat/server";

export const createApp = (db: ServerDb) =>
	createApi({
		trustedOrigins: ["http://localhost:5173"],
		auth: createAuth({ getDb: () => db, cookieName: "acme_session" }),
	});
```

```tsx
import { httpSession, SessionProvider } from "@verstat/auth/client";
import { LoginScreen, RequireSession } from "@verstat/auth/screens";
import { App } from "./App.js";

export const Root = () => (
	<SessionProvider port={httpSession} storagePrefix="acme">
		<RequireSession login={<LoginScreen subtitle="Acme" />}>
			<App />
		</RequireSession>
	</SessionProvider>
);
```

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add sign-in of Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. Every side needs its own packages in the project: a server `@verstat/server` with Hono, Drizzle and PostgreSQL, a front end `@verstat/api-client` with React 19, and the screens `@verstat/ui`.

## Contents

- `dist/` — the code, ES modules with their types.
- `migrations/` — the pattern of the migration, which a project copies among its own.
- `styles/` — the line for Tailwind CSS that finds the classes of the screens.
- `docs/auth.md` — what the package gives, and every public name; `docs/server.md` — sign-in on a server; `docs/session.md` — the session on a front end; `docs/session-end.md` — a session that ends; `docs/session-port.md` — a foreign server; `docs/screens.md` — the screens; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.
- `AGENTS.md` — the digest of its rules, which a project imports into every session of its agent.

## License

[MIT](LICENSE)
