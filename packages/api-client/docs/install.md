---
type: guide
description: How the agent adds @verstat/api-client to a React application — the package at the exact version of the project's other Verstat packages, with @verstat/contract, zod and React, and the import of the digest of its rules; the client of the project's own server or of a foreign one; whose the data are; the first entity on a screen; and how to check that it works. Read when the user asks to add the data of a front end of Verstat to an application, or to connect an application to an API.
related: [node_modules/@verstat/api-client/docs/api-client.md, node_modules/@verstat/api-client/docs/server.md, node_modules/@verstat/api-client/docs/owner.md, node_modules/@verstat/contract/docs/install.md]
---

# Installing @verstat/api-client in an application

`@verstat/api-client` reads and saves the records of a React application through an API: the project's own, or somebody else's. The entities are described by the models of `@verstat/contract`.

## 1. The package

1. Add it to the application as a dependency, not a development dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/api-client@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version, so that the framework changes only through a deliberate update; where `@verstat/method` is installed, `verstat check` fails otherwise. When the project's version of Verstat is older than the first release of this package, update the project first, by `node_modules/@verstat/method/docs/update.md`.
2. Add `@verstat/contract` too, by `node_modules/@verstat/contract/docs/install.md`, where the project doesn't have it: the entities are declared by its `defineModel`. In a front end without a server of its own the models live in the application, in one directory of theirs.
3. `react` 19 and zod 4 come from the application: they are peer dependencies, because an application must have one React, and the schemas of its models one copy of zod. Add those it doesn't have, each at its major: `pnpm add react@19 zod@4`. If the application has a later major already, tell the user before you change it.
4. The package is ES modules with their types. TypeScript finds them with `"moduleResolution": "bundler"` or `"nodenext"` in the project's `tsconfig.json`, and `"strict": true` is needed for the types of the models.
5. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/api-client/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads how a screen takes its data and saves them; where `@verstat/method` is installed, `verstat check` fails without the line.

## 2. The setup

1. **The server.** Ask the user which API the application works with, unless the project shows it. For a server that answers by `@verstat/contract` take `FetchApiClient`; for any other write a client: `node_modules/@verstat/api-client/docs/server.md`.
2. Call `configureApiClient` once at the entry of the application, before the first render, with the client and with `onError`, the one place where a failure is shown and logged: `node_modules/@verstat/api-client/docs/errors.md`.
3. **The owner of the data.** Ask the user whose the records are, unless the project shows it: a company, the person who signed in, or everybody's. Write a `PlaceOf` for it: `node_modules/@verstat/api-client/docs/owner.md`.

In an application that already reads its data in another way, don't rewrite it in the installation: that is work of its own, and its order is the user's decision. Both ways can live side by side.

## 3. Check

1. Declare one entity, its repository and its hook, and show its list on a screen: `node_modules/@verstat/api-client/docs/api-client.md` and `node_modules/@verstat/api-client/docs/reading-and-saving.md`.
2. Look at the request in the browser: its address, its method, and the cookie or the header of the sign-in.
3. Stop the server, or break the address, and read again: the failure comes to `onError` and to the screen, and nothing is unhandled in the console.
4. Run the project's type check and its tests.
