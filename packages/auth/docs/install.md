---
type: guide
description: How the agent adds @verstat/auth to a project — the questions to ask before, the package at the exact version of the project's other Verstat packages, the import of the digest of its rules, the server side with the tables, the copy of the migration and createAuth, the front end with checkSession, SessionProvider, the dictionary, the styles and ToastProvider, a front end on top of a foreign server, the account of the owner to register first, and how to check that it works. Read when the user asks to add sign-in to a project.
related: [node_modules/@verstat/auth/docs/auth.md, node_modules/@verstat/auth/docs/server.md, node_modules/@verstat/auth/docs/session.md, node_modules/@verstat/auth/docs/session-port.md, node_modules/@verstat/auth/docs/screens.md, node_modules/@verstat/server/docs/install.md, node_modules/@verstat/api-client/docs/install.md, node_modules/@verstat/ui/docs/install.md]
---

# Installing @verstat/auth in a project

`@verstat/auth` lets people register and sign in, by an email and a password. It has a side for a server on `@verstat/server` and a side for a front end on React, and a project takes one of them or both.

## 1. What to ask first

Ask the user, in one message and with your recommendations, what the project doesn't show:

- **which server signs people in:** the project's own, or a foreign one that the project only calls. With a foreign one do parts 2 and 4 only;
- **who may register:** everybody, or nobody but those the project lets in: `node_modules/@verstat/auth/docs/server.md`;
- **which screens of the package to take:** all of them, or only the session, with screens of the project's own;
- whom a person writes to about a forgotten password, for the screen of sign-in to say: the package doesn't restore one. There may be nobody, and then nothing is said;
- whether they agree to what the package doesn't have: a forgotten password can't be restored, and addresses aren't confirmed.

## 2. The package

1. Add it to the package of the server, and to that of the front end, as a dependency, not a development dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/auth@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version, so that the framework changes only through a deliberate update; where `@verstat/method` is installed, `verstat check` fails otherwise. When the project's version of Verstat is older than the first release of this package, update the project first, by `node_modules/@verstat/method/docs/update.md`.
2. The rest comes from the project, each side with its own packages. They are peer dependencies, and optional ones, so a package manager doesn't say which of them is missing: the first import does. Go through the procedures of those that the project doesn't have:
   - a server: `node_modules/@verstat/server/docs/install.md`, which adds Hono, Drizzle and zod too;
   - a front end: `node_modules/@verstat/api-client/docs/install.md`, which adds React and zod too;
   - the screens: `node_modules/@verstat/ui/docs/install.md`, which adds `@verstat/i18n` and Tailwind CSS too.
3. The package is ES modules with their types. TypeScript finds them with `"moduleResolution": "bundler"` or `"nodenext"` in the project's `tsconfig.json`.
4. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/auth/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads what to do with a 401, and what to close when a password is changed; where `@verstat/method` is installed, `verstat check` fails without the line.

## 3. The server

1. **The tables.** Take them into the schema of the project, so that a table of yours can refer to a user and a query can join them:

   ```ts
   // apps/server/src/db/schema.ts
   export * from "@verstat/auth/schema";
   ```

2. **The migration.** Copy `node_modules/@verstat/auth/migrations/0001_identity.sql` into the project's directory of migrations, under its next number and with the end of the name kept, such as `0004_identity.sql`. The pattern isn't applied from the package: the database is the project's, and so is every file that changes it. After it is applied, don't edit it: `node_modules/@verstat/server/docs/migrations.md`. A project that already has a table named `users` or `sessions` needs a plan of its own: tell the user before you go on.
3. **The application.** Give `createAuth` to `createApi`, with a name of the cookie of the project's own, and name the addresses that answer without sign-in in `open`:

   ```ts
   // apps/server/src/app.ts
   export const createApp = (db: ServerDb) =>
   	createApi({
   		trustedOrigins: ["http://localhost:5173"],
   		auth: createAuth({ getDb: () => db, cookieName: "acme_session" }),
   		open: ["/api/health"],
   	}).route("/api/health", healthRoutes);
   ```

4. **Behind a proxy** call `configureServer({ trustProxy: true })` before the application is made. Without it the cookie goes out unprotected over HTTPS, and all people share one limit of attempts at a password: `node_modules/@verstat/auth/docs/server.md`.
5. **Whose the records are.** For the person's own take `personalRows`: `node_modules/@verstat/auth/docs/server.md`.

## 4. The front end

1. **The client of the data** asks about the session on a 401. In the project's call of `configureApiClient`:

   ```ts
   configureApiClient({
   	client: new FetchApiClient({
   		baseUrl: import.meta.env.VITE_API_URL,
   		onUnauthorized: checkSession,
   	}),
   	onError: showFailure,
   });
   ```

   A request past this client goes by `sessionFetch`: `node_modules/@verstat/auth/docs/session-end.md`.
2. **The session,** around everything that reads data. With a server on `@verstat/auth/server` the port is `httpSession`; for a foreign one write a port first: `node_modules/@verstat/auth/docs/session-port.md`.

   ```tsx
   <ToastProvider>
   	<SessionProvider port={httpSession} storagePrefix="acme">
   		<RequireSession login={<LoginScreen subtitle="Acme" />}>
   			<App />
   		</RequireSession>
   	</SessionProvider>
   </ToastProvider>
   ```

   `ToastProvider` of the kit is needed by `AccountScreen` alone, which tells by a toast that something is saved. `EnvironmentProvider` and `ThemeProvider` of the kit stand above all of this: the screens go by the layout, and have a switch of the theme.
3. **The words.** Register the dictionary of the screens in `setupI18n`: `{ ns: AUTH_NAMESPACE, resources: authLocales }`, both from `@verstat/auth/screens`. It comes in Ukrainian, English and Russian; for another language of the product, bring a dictionary translated from `authLocales.en`.
4. **The styles.** One line in the product's own CSS, after Tailwind and the kit:

   ```css
   @import "tailwindcss";
   @import "@verstat/ui/globals.css";
   @import "@verstat/auth/screens.css";
   ```

   Without it the screens lose the classes that nothing else in the product uses, and no error says so.
5. **The account.** Give `AccountScreen` an address of the project's own, and lead to it from `UserTile` in the side panel and in the system menu of a phone: `node_modules/@verstat/auth/docs/screens.md`.

A project that takes only the session, with screens of its own, skips the words, the styles and `ToastProvider`.

## 5. Check

1. Apply the migration, start the server, and ask for any closed address without sign-in: the answer is 401.
2. **Register the owner of the project first, before the server is open to anybody.** The first person in an empty table becomes the administrator of the platform.
3. Sign out and in again. Reload the page: the person is still signed in. Look at the cookie in the browser: over HTTPS its name begins with `__Host-`, and it is `Secure`.
4. Look at the screen of sign-in and at the account in the light and the dark theme, at the width of a phone, and in every language of the product: the logo is the product's, and the line about a forgotten password names whom to write to.
5. End the session under the open application — delete its record from `sessions`, or change the password in another browser — and do something that asks the server: the screen of sign-in comes, and says that the session has ended.
6. Stop the server, and reload the page: the application says that the server doesn't answer, and comes back by itself when it is up.
7. Run the project's type check and its tests.
