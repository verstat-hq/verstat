---
"@verstat/method": patch
---

The project's own rules in `AGENTS.md` ask only for what the agent can't learn from Verstat or from the project's files: the language of the documentation, the package manager, the project's own commands and rules.

**What changes.** The template `node_modules/@verstat/method/templates/AGENTS.md`, and step 2 of `node_modules/@verstat/method/docs/install.md`, ask for the section of the project's own rules only the language of the project's documentation, its package manager, its own commands to build, test and run it, if it has any, and its own rules. `install.md` says what doesn't go there: a retelling of the rules of Verstat; what the project's files show, such as `package.json`, the lock file or the hooks; and a state or a plan that goes stale.

**Where to find it.** Only a new installation follows the template and these steps; a project already installed is not changed.

**What to do.** Nothing.

**How to check.** Nothing.
