---
"@verstat/method": patch
---

`verstat check` warns of a path that leads out of the project to a file that is there only on this machine.

**What changes.** A path that leads out of the repository, such as `../../../docs/money.md` from its root, passed without a word when a file happened to be there: in a worktree inside the main copy, such as `.claude/worktrees/<name>`, or beside a neighboring repository. The gate passed on that machine, and the same commit failed in CI or in a clone made elsewhere. Now the check warns of it: in a link of a document, an instruction file or a skill, in the header of a document, in a comment of code, in a code span of `AGENTS.md`, `CLAUDE.md` or a rule, and in an import line of `AGENTS.md`. A warning doesn't stop the gate; a later breaking version is to make it an error. A path to a place where nothing is stays an error, as before.

**Where to find it.** `verstat check` names each such path, with its file and line: "leads out of the project". Run it in the copy where the work is done: a worktree inside the main copy shows what the main copy may not.

**What to do.** Nothing is required. For each path it names:

1. A path to a file of the project itself, with a `../` too many: write it from the project root, such as `docs/money.md`; a link in Markdown, from the document it stands in.
2. A path to a neighboring repository, written on purpose: name the repository by its name or its address instead, such as `billing` without a `/`, or leave the path for now.

**How to check.** `verstat check` passes, and warns only of the paths left on purpose.
