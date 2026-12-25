---
"@verstat/contract": patch
---

The first release: the language in which an entity is described once for the server and the front end, the form of the answers and the errors of an API, and the common codes of errors.

**What changes.** The package is published for the first time. It gives a project `defineModel`: an entity is described once, by its fields as schemas of zod, and the schemas and the types of its creation, its change, its answer and the request of its list come from that description. Beside it stand the form of an answer and of an error, the codes both sides know, and `formatZodIssues`, which turns what zod found into codes and addresses of fields. The entry `@verstat/contract/testing` gives made-up models for the tests of code that works with any model. The same code runs on a server and in a browser. Its digest holds four rules: an entity is described once, by a model; what the server changes is declared in `managed`; a model holds no secret; an error is a code and not a phrase.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. No other package needs it but `@verstat/api-client`, whose procedure of installation leads here, so a project that takes neither has nothing to add.

**What to do.** Nothing, unless the user asks to add the package, or one that needs it. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, add this one at the same exact version, and follow `node_modules/@verstat/contract/docs/install.md`. It needs `@verstat/values` and zod 4. In a project that already describes its entities in another way, don't rewrite them in the installation: that is work of its own, and its order is the user's decision.

**How to check.** As the last section of that procedure says: the project's type check and its tests pass, and `verstat check` finds the import of the digest.
