---
type: rule
description: Every change passes the gate before it is pushed — what the gate runs, how the project extends it, and why it is not bypassed. Read before a push, and when the gate fails.
related: [node_modules/@verstat/method/docs/rules/documentation.md, node_modules/@verstat/method/docs/install.md, node_modules/@verstat/method/docs/command.md]
---

# The gate

Don't push a change that hasn't passed the gate. The gate is the command `verstat gate`, and git runs it before every push as the `pre-push` hook. It runs these in order and stops at the first failure:

1. `verstat check` — the checks of the documentation (`node_modules/@verstat/method/docs/rules/documentation.md`) and of how Verstat is connected to the project;
2. the project's `check`, `test` and `build` scripts from `package.json`, those that exist, through the project's package manager;
3. the project's own commands, from `gate.commands` in `verstat.config.json`, through the shell.

The warnings and notices of `verstat check` don't stop it. How to run the command, how it finds the package manager, what it prints and its exit codes: `node_modules/@verstat/method/docs/command.md`.

- Don't bypass the gate — `git push --no-verify`, a disabled hook, a check switched off — unless the user tells you to for this push.
- When the gate fails, fix the cause or report it. Don't push around it.
- A command the gate runs fails on a problem rather than fixing it: a formatter that rewrites files and exits with success is never red. Put the check mode of such a tool into the script.
- The project extends the gate through `gate.commands`, not by editing the hook. Which linter, test runner and build tool the project uses is its own decision: the gate runs them through the project's scripts.

## Why before a push

A push is the last moment a change can be stopped before others build on it. Before every commit the gate would run too often: a full run takes from seconds to minutes, and commits come many times an hour.

## Why it isn't bypassed

A failed check is information about the change. Agents have been seen to rerun a failed step with a flag that skips its check, and that turns a stopped mistake into a published one. The gate is there for exactly that moment.
