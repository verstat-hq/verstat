---
type: module
description: What @verstat/auth gives and how a project uses it — registration, signing in by an email and a password and the account, on a server of @verstat/server and in a React front end, with five entries of which a project takes one side or both — the boundary of the package, what it doesn't do, how a request goes from the screen to the session, every public name, and the least a project writes. Read before you add sign-in to a project, or when you need to know who has signed in.
related: [node_modules/@verstat/auth/docs/install.md, node_modules/@verstat/auth/docs/server.md, node_modules/@verstat/auth/docs/session.md, node_modules/@verstat/auth/docs/session-end.md, node_modules/@verstat/auth/docs/session-port.md, node_modules/@verstat/auth/docs/screens.md, node_modules/@verstat/server/docs/api.md, node_modules/@verstat/api-client/docs/owner.md]
---

# @verstat/auth

A project takes this package so that people can register and sign in. It has both sides of it: the routes, the sessions and the tables for a server on `@verstat/server`, and the session and the finished screens for a front end on React. The two sides change together, so they are one package; a project may take one of them alone.

## The boundary of the package

- It answers one question: who has come. What they may do, the project decides: a company, a workspace, a role or a permission is none of its business, and it needs none of them to work.
- It signs people in by an email and a password. There is no signing in through another service, such as Google.
- It sends no emails, so nobody confirms an address, and **a forgotten password can't be restored** by the person: tell the user of it before the project opens to people.
- An email can't be changed, and an account can't be deleted, from a screen or by a route.
- Registration is open to everybody who reaches the server. How a project closes it: `node_modules/@verstat/auth/docs/server.md`.
- The server side stands on `@verstat/server`, with PostgreSQL. A front end works with any server, through a port: `node_modules/@verstat/auth/docs/session-port.md`.

## The entries

| Entry | For | What it needs in the project |
|---|---|---|
| `@verstat/auth` | both sides: the user, the checks, the codes | zod |
| `@verstat/auth/server` | a server | `@verstat/server`, Hono, Drizzle |
| `@verstat/auth/schema` | the tables of a server | `@verstat/server`, Drizzle |
| `@verstat/auth/client` | the session on a front end | `@verstat/api-client`, React |
| `@verstat/auth/screens` | the screens | the same, and `@verstat/ui` with `@verstat/i18n` |
| `@verstat/auth/screens.css` | the styles of the screens | Tailwind, `@verstat/ui` |

An entry never imports what belongs to the other side. A server installs no React, and a front end neither Hono nor a driver of a database.

## How it works

```
a front end                                  a server on @verstat/server

SessionProvider   asks who has signed in     createApi({ auth: createAuth(…) })
   │              through the port              │
   │                                            ├─ /api/auth/*   routes: open by themselves
RequireSession    the content, or               │
   │              the screen of sign-in         ├─ /api/*        guard: the cookie of a session,
   │                                            │                or a 401
the screens       useSession, personalPlace     │
                                                the handlers     userId in the context,
                                                                 personalRows
```

The session is a cookie that a script can't read, with a record in the database. The guard finds the record by the cookie, and puts the user into the context of the request. The front end doesn't see the cookie: it asks the server who has signed in, and holds the answer.

The screen of sign-in has no address. It stands in place of whatever is closed, so after signing in a person is where they were going.

## The least a project writes

A server:

```ts
// apps/server/src/app.ts
import { createAuth } from "@verstat/auth/server";
import { createApi, type ServerDb } from "@verstat/server";

export const createApp = (db: ServerDb) =>
	createApi({
		trustedOrigins: ["http://localhost:5173"],
		auth: createAuth({ getDb: () => db, cookieName: "acme_session" }),
	});
```

A front end:

```tsx
// apps/web/src/Root.tsx
import { httpSession, SessionProvider } from "@verstat/auth/client";
import { LoginScreen, RequireSession } from "@verstat/auth/screens";
import { App } from "./App.js";

export function Root() {
	return (
		<SessionProvider port={httpSession} storagePrefix="acme">
			<RequireSession login={<LoginScreen subtitle="Acme" />}>
				<App />
			</RequireSession>
		</SessionProvider>
	);
}
```

The rest — the migration, the client of the data, the dictionary, the styles — is in `node_modules/@verstat/auth/docs/install.md`.

## Interface

| What | Names |
|---|---|
| **`@verstat/auth`** | |
| Who a user is | `AuthUser` |
| The checks, for the server and for a form | `authCredentialsSchema`, `AuthCredentials`, `updateProfileSchema`, `UpdateProfilePayload`, `changePasswordSchema`, `ChangePasswordPayload` |
| The length of a new password | `PASSWORD_MIN_LENGTH`, `PASSWORD_MAX_LENGTH` |
| The codes by which sign-in refuses | `AuthErrorCode` |
| **`@verstat/auth/server`** | `node_modules/@verstat/auth/docs/server.md` |
| Sign-in, for `createApi` | `createAuth`, `AuthConfig`, `PasswordChanged` |
| The user in the context of a request | `AuthEnv`, `SessionVariables`, `requireSignedIn` |
| The person's own records | `personalRows`, `PersonalOwner` |
| The administrator of the platform | `requirePlatformAdmin`, `isPlatformAdmin`, `PlatformAdminCheck` |
| The parts, for a guard of your own | `SessionStore`, `ValidSession`, `SESSION_TTL_MS`, `createSessionCookie`, `SessionCookie` |
| **`@verstat/auth/schema`** | |
| The tables | `users`, `userIdentities`, `sessions` |
| Their rows | `UserRow`, `UserIdentityRow`, `SessionRow` |
| The ways to sign in that the table knows | `AUTH_PROVIDERS`, `AuthProviderName` |
| **`@verstat/auth/client`** | `node_modules/@verstat/auth/docs/session.md` |
| The session | `SessionProvider`, `SessionProviderProps`, `useSession`, `SessionStatus`, `SessionContextValue`, `SessionContext` |
| The server behind it | `httpSession`, `SessionPort`, `SessionUser`: `node_modules/@verstat/auth/docs/session-port.md` |
| The end of a session | `checkSession`, `sessionFetch`: `node_modules/@verstat/auth/docs/session-end.md` |
| The person's own data | `personalPlace`, `PersonalOwner` |
| The account, for a screen of your own | `useUpdateProfile`, `UseUpdateProfileResult`, `useChangePassword`, `UseChangePasswordResult` |
| **`@verstat/auth/screens`** | `node_modules/@verstat/auth/docs/screens.md` |
| Signing in | `RequireSession`, `RequireSessionProps`, `LoginScreen`, `LoginScreenProps` |
| The account | `AccountScreen`, `AccountScreenProps`, `PasswordQuestion`, `AccountCardHeader`, `AccountCardHeaderProps` |
| Who has signed in, for a side panel | `UserTile`, `UserTileProps`, `UserTileLinkProps` |
| The words | `AUTH_NAMESPACE`, `authLocales` |

`SessionContext` is for a test that gives a component a session by hand. An application reads it by `useSession`.

## Running

The package runs nothing by itself. The project copies the migration, applies it with its own, and puts the parts into its server and its front end: `node_modules/@verstat/auth/docs/install.md`.

## The tests a project keeps

- **A stranger gets a 401** from every address that isn't named in `open`.
- **A person doesn't see another's records:** two people, a record of one, and a request of the other by its id.
- A component that reads the session is tested under a `SessionContext.Provider` with a made-up value: no server is needed.
