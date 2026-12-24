---
"@verstat/method": patch
---

A project may have packages of its own with a name under `@verstat/`: `verstat check` no longer takes them for packages of Verstat.

**What changes.** `verstat check` took every package named `@verstat/…` whose source is in the repository for a package of Verstat, and failed on it in a project: it asked for its installation at the root, its `docs/install.md` and its upgrade note, and, where the root links to it, for its import line in `AGENTS.md` and a map of its own; in the workspaces of npm, also for an exact version. Now it asks this only in the repository of Verstat, which installs the method from its own source. In a project, where the method comes from the registry, such a package is the project's own: its documents are checked as the project's, and are on the map of the section of their directory. The packages from the registry are checked as before.

**Where to find it.** A project with a package of its own under `@verstat/`: `git grep '"name": "@verstat/' -- '*package.json'` finds them.

**What to do.** Nothing. If something was added to the project only for the check, it may go: such a package among the dependencies of the root, its import line in `AGENTS.md`, or a `docs/MAP.md` built inside the package. After removing it, run `verstat map`.

**How to check.** `verstat check` passes, with no line that ends in `[packages]`.
