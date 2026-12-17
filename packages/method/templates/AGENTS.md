# <Project name>

<What the project is, in a sentence or two.> It is built on Verstat: https://github.com/verstat-hq/verstat.
If `node_modules/@verstat/method/AGENTS.md` does not exist, install the project's dependencies, then follow `node_modules/@verstat/method/docs/install.md`.
Where a rule of this project contradicts a rule of Verstat, the project's rule wins.

@node_modules/@verstat/method/AGENTS.md
@docs/MAP.md

## Only on the user's word

Take these actions only when the user tells you to in the conversation, naming the action. An approval covers the action it names, not the next one of the same kind.

- Deploy to any environment, and apply migrations to its database.
- Delete data you did not create in this task: database records, files, records in other systems.
- Create, switch or delete a branch or a worktree. Work in the current branch: other agents may work in the same directory, and switching the branch pulls files from under them. Permission to push is not permission to choose the branch.
- Commit or push a large change: a new feature or module, a change of the architecture or of a database schema. Report on it first.
- Merge into the release branch.
- Publish: a package, a release, a post or a message outside this conversation.
- Change settings shared with others: CI, the repository's settings, secrets, the agent's permission settings.

## Without asking

Take these actions without asking for approval.

- Read the project's files, and run commands that only read.
- Run the checks, tests and builds, and `verstat check`, `verstat map` and `verstat gate`.
- Change files in the working tree as the task needs, and write the documentation of your changes.
- Install dependencies from the lock file.
- Commit a small change and push it to the current branch: a bug fix, a typo, documentation, formatting, a small test.

## <The project's rules>

<Only what the agent can't learn from the rules of Verstat or from the project's files: the language of the project's documentation, its package manager, its own commands to build, test and run it, if it has any, and its own rules.>
