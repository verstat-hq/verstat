---
"@verstat/method": patch
---

The installation reads the template of `AGENTS.md` at the tag `v<version>`, which a release now has instead of a tag for each package.

**What changes.** From 0.1.3 on, a version of Verstat has one tag in its repository, `v<version>`, and one GitHub release for all packages. Step 0 of `node_modules/@verstat/method/docs/install.md` gives the address of the template by that tag. The versions up to 0.1.2 keep their tags, `@verstat/<name>@<version>`, and the addresses that name them still open.

**Where to find it.** Only a new installation follows step 0. A project installed before is concerned only if its own files link to the repository of Verstat by a tag: search them for `verstat-hq/verstat` next to `@verstat/`.

**What to do.** In each such address that is to name 0.1.3 or a later version, write `v<version>` in place of `@verstat/<name>@<version>`. Leave the addresses of the versions up to 0.1.2.

**How to check.** Each address changed opens.
