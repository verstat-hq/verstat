---
"@verstat/method": patch
---

The installation makes git ignore `node_modules/` before anything is installed: it creates `.gitignore` in a project without one, and checks the one a project has.

**What changes.** `node_modules/@verstat/method/docs/install.md` asks the agent, before it installs anything, to create `.gitignore` with the line `node_modules/` in a project without one, and in a project with one to check that git ignores `node_modules/`, adding the line if not.

**Where to find it.** A new installation follows it. A project installed before is not changed, but one set up without a `.gitignore` may have committed `node_modules/`.

**What to do.**

1. In the project, run `git check-ignore -q node_modules/`. If it fails, add the line `node_modules/` to `.gitignore`, and create the file if there is none.
2. If `git ls-files node_modules` lists files, git tracks them: remove them from the index with `git rm -r --cached node_modules`, which keeps them on disk, and commit as the project's lists of actions allow.

**How to check.** `git check-ignore -q node_modules/` succeeds, and `git ls-files node_modules` lists nothing.
