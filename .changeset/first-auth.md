---
"@verstat/auth": patch
---

The first release: sign-in by an email and a password, for a server and for a front end.

**What changes.** The package is published for the first time. `createAuth` gives `createApi` of `@verstat/server` the routes of registration, sign-in and the account, and the guard on everything else; a session is a cookie with a record in PostgreSQL, and `personalRows` keeps a person to their own records. On a front end `SessionProvider` knows who has signed in, asks the server on a 401, and leads to the sign-in when a session has ended; a foreign server is plugged in by `SessionPort`. The screens of signing in, of registering and of the account are ready, on `@verstat/ui`, in Ukrainian, English and Russian. A project takes one side or both. The package knows nothing of tenants, roles and permissions. It has no way to restore a forgotten password, confirms no address and signs nobody in through another service. Its digest holds four rules: the user is taken from the session; a 401 asks, and doesn't sign out; what else a password opened is closed with it; more about a person goes into a table of the project's own.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. No other package needs it, so a project that doesn't take it has nothing to add.

**What to do.** Nothing, unless the user asks to add sign-in. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, add this one at the same exact version, and follow `node_modules/@verstat/auth/docs/install.md`: it begins with what to ask the user. A project that signs people in already keeps its own way; whether to move to this one is the user's decision, and a table named `users` or `sessions` needs a plan before it.

**How to check.** As the last section of that procedure says; and, where `@verstat/method` is installed, `verstat check` finds the import of the digest.
