---
"@verstat/api-client": patch
---

The first release: reading and saving the records of a React application through an API, its own or a foreign one, with one hook for a collection and one form of an error.

**What changes.** The package is published for the first time. From the model of an entity, made by `defineModel` of `@verstat/contract`, it gives a front end the requests to its collection and one hook, `useEntity`, with the records, the methods to read and to save them, the flags and the errors. A newer reading cancels the one before it, and a change of the owner of the data clears what was read. A server that answers by the contract has its client ready, `FetchApiClient`; for a foreign API the project writes a class with five methods, and nothing above it changes. The package knows no session and no tenant: whose the data are, the project says. Its digest holds four rules: a screen takes its data by the hook of the entity; the list is read again by whoever shows it; the result of a saving is checked; a foreign API is translated by its client alone.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. No other package needs it, so a project that doesn't take it has nothing to add.

**What to do.** Nothing, unless the user asks to add the package. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, add this one at the same exact version, and follow `node_modules/@verstat/api-client/docs/install.md`. It needs `@verstat/contract`, React 19 and zod 4, and doesn't need the kit, `@verstat/ui`. In an application that already reads its data in another way, don't rewrite it in the installation: both ways can live side by side, and the order of the move is the user's decision.

**How to check.** As the last section of that procedure says: a list of the first entity is on a screen, a failure of its reading comes to `onError` and to the screen, the project's type check and its tests pass, and `verstat check` finds the import of the digest.
