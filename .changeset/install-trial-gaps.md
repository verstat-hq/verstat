---
"@verstat/method": patch
---

The installation creates a git repository when there is none, asks the user for the author of commits, the license and the confirmation of each list of actions, and writes the project's part of `AGENTS.md` in the language of its documentation.

**What changes.** `node_modules/@verstat/method/docs/install.md` asks the agent: to create a git repository in a project without one, suggesting `main` for its branch; to ask the user for the author of commits when git has none, rather than take one from another project; to remove `"main"` naming a missing file from a new `package.json`, and to ask about its license, a project that is not published getting `"private": true` and no license; to write the project's part of `AGENTS.md` in the language of the project's documentation; to have each list of actions confirmed whole; and to check that no placeholder of the template is left in `AGENTS.md`.

**Where to find it.** Only a new installation follows these steps; a project already installed is not changed.

**What to do.** Nothing.

**How to check.** Nothing.
