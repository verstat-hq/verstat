---
"@verstat/server": patch
---

The documents name `@verstat/auth`, sign-in by an email and a password, as what a project may plug into `auth`.

**What changes.** Only the documents: the code of the package is the same. `api.md`, `install.md` and `owner.md` said that a project writes its sign-in itself or takes it from some package. The framework has one now, `@verstat/auth`, a package of its own: its `createAuth` gives `createApi` the routes and the guard, and its `personalRows` is the owner of a person's own records. The place for a sign-in is what it was, and `@verstat/server` still has none.

**Where to find it.** A project that hasn't added sign-in yet, or that is about to write a guard. A project with a guard of its own keeps it.

**What to do.** Nothing. When the user wants people to sign in by an email and a password, and npm has `@verstat/auth` at the version of the project, offer it instead of a guard written by hand.

**How to check.** Nothing.
